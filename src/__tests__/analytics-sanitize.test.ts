import { expect, test } from "vitest";
import { sanitizeEvent, sanitizeQuery, visitSource } from "@/lib/analytics/sanitize";

const source = (search: string, referrer = "") =>
  visitSource({ search, referrer, host: "conetza.ar" });

test("origen: solo códigos de la lista cerrada", () => {
  for (const code of ["x", "ig", "tiktok", "twitch", "discord"]) {
    expect(source(`?utm_source=${code}`)).toBe(code);
  }
  expect(source("?utm_source=facebook")).toBeUndefined();
  expect(source("?utm_source=ana@example.com")).toBeUndefined();
  expect(source("")).toBeUndefined();
});

test("origen: solo el dominio del otro sitio, nunca la dirección completa ni el propio", () => {
  expect(source("", "https://www.google.com/search?q=ana")).toBe("ref:www.google.com");
  expect(source("?utm_source=facebook", "https://t.co/abc")).toBe("ref:t.co");
  expect(source("?utm_source=x", "https://t.co/abc")).toBe("x");
  expect(source("", "https://conetza.ar/privacidad")).toBeUndefined();
  expect(source("", "no es una url")).toBeUndefined();
  expect(source("", `https://${"a".repeat(60)}.${"b".repeat(60)}.com/`)).toBeUndefined();
});

test("búsqueda: reemplaza los emails y recorta a 100 caracteres", () => {
  expect(sanitizeQuery("soy ana@example.com y beto@mail.com")).toBe("soy [email] y [email]");
  expect(sanitizeQuery("canal de @ana")).toBe("canal de @ana");
  expect(sanitizeQuery("😀".repeat(101))).toBe("😀".repeat(100));
  const cut = sanitizeQuery("b".repeat(95) + " ana@example.com");
  expect(cut).toHaveLength(100);
  expect(cut).not.toContain("ana");
});

test("acepta los eventos definidos y descarta los campos de más", () => {
  const extra = { ip: "203.0.113.7", email: "ana@example.com" };
  for (const event of [
    { name: "visit", page: "/" },
    { name: "visit", page: "/demo/buscador", source: "ref:t.co" },
    { name: "search", section: "collab", query: "terror" },
    { name: "click", target: "waitlist", reason: "reclamar_canal" },
    { name: "click", target: "discord" },
  ]) {
    expect(sanitizeEvent({ ...event, ...extra })).toEqual(event);
  }
  expect(sanitizeEvent({ name: "visit", page: "/", source: "facebook" })).toEqual({
    name: "visit",
    page: "/",
  });
});

test("rechaza lo que no es un evento definido", () => {
  for (const input of [
    null,
    "visit",
    [],
    {},
    { name: "purchase" },
    { name: "visit" },
    { name: "visit", page: "sin-barra" },
    { name: "visit", page: "/?email=ana" },
    { name: "visit", page: "/" + "a".repeat(100) },
    { name: "search", section: "otra", query: "x" },
    { name: "search", section: "buscador" },
    { name: "click", target: "waitlist" },
    { name: "click", target: "otro" },
  ]) {
    expect(sanitizeEvent(input), JSON.stringify(input)).toBeNull();
  }
});
