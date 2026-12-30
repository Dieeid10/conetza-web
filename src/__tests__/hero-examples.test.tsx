import { existsSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CREATORS, GOALS, PHOTO_CREDITS, PORTFOLIO, STREAMS } from "@/components/landing/examples";
import { ConnectExamples, WatchExamples } from "@/components/landing/HeroExamples";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { track } from "@/lib/analytics/track";

vi.mock("@/lib/analytics/track", () => ({ track: vi.fn() }));

const button = (name: string) => screen.getByRole("button", { name });
const press = (name: string) => fireEvent.click(button(name));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  vi.spyOn(Storage.prototype, "setItem");
});

afterEach(() => {
  // No example stores data or records events, whatever was touched (AC-1.5).
  expect(track).not.toHaveBeenCalled();
  expect(fetch).not.toHaveBeenCalled();
  expect(Storage.prototype.setItem).not.toHaveBeenCalled();
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("ver: cada opción muestra su stream, con la etiqueta de ejemplo", () => {
  render(<WatchExamples />);
  expect(STREAMS.map((stream) => stream.option)).toEqual(["carpintería", "dibujo", "terror"]);
  for (const stream of STREAMS) {
    press(stream.option);
    expect(button(stream.option).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
    expect(screen.getByText(stream.title)).toBeDefined();
    expect(screen.getByRole("img", { name: stream.image.alt })).toBeDefined();
    expect(screen.getAllByText("Ejemplo")).toHaveLength(1);
  }
});

test("collab: Pasar muestra otro perfil y Conectar los une", () => {
  render(<ConnectExamples />);
  expect(screen.getByText("Luna")).toBeDefined();
  press("Pasar");
  expect(screen.queryByText("Luna")).toBeNull();
  expect(screen.getByText("Bruno")).toBeDefined();
  press("Pasar");
  expect(screen.getByText("Luna")).toBeDefined();

  press("Conectar");
  const result = screen.getByRole("figure");
  expect(within(result).getByText("¡Se conectaron!")).toBeDefined();
  expect(within(result).getByText("Ejemplo")).toBeDefined();
  expect(document.activeElement).toBe(result);

  press("collab");
  expect(button("Conectar")).toBeDefined();
});

test("artistas: muestra el portfolio y que toma encargos", () => {
  render(<ConnectExamples />);
  press("artistas");
  expect(screen.getByText("Ejemplo")).toBeDefined();
  expect(screen.getByText("Abierto a encargos")).toBeDefined();
  expect(screen.getAllByRole("listitem")).toHaveLength(3);
});

test("mi camino: dice qué meta alcanzó en cada punto y cuáles faltan, sin seguidores ni viewers", () => {
  render(<ConnectExamples />);
  press("mi camino");
  const items = (list: string) =>
    within(screen.getByRole("list", { name: list }))
      .getAllByRole("listitem")
      .map((item) => item.textContent);

  expect(items("El camino de Vera")).toEqual([
    "Primer streamAlcanzada",
    "Primera collabAlcanzada",
    "Primer mes en vivoPróxima",
  ]);
  const goals = items("Metas por cumplir");
  expect(goals).toEqual(GOALS.map(({ text, done, total }) => `${text}${done} de ${total}`));
  expect(GOALS.every(({ done, total }) => done < total)).toBe(true);
  expect(goals.join(" ")).not.toMatch(/seguidor|viewer/i);
});

test("mi camino: Celebrar se marca y se desmarca", () => {
  render(<ConnectExamples />);
  press("mi camino");
  expect(screen.getByText("Ejemplo")).toBeDefined();
  expect(button("Celebrar").getAttribute("aria-pressed")).toBe("false");
  press("Celebrar");
  expect(button("Celebrar").getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("¡Bien, Vera!")).toBeDefined();
  press("Celebrar");
  expect(button("Celebrar").getAttribute("aria-pressed")).toBe("false");
});

test("las imágenes existen, solo las fotos no son ilustraciones, y cada foto tiene su crédito", () => {
  const images = [...STREAMS, ...CREATORS, ...PORTFOLIO].map(({ image }) => image);
  for (const image of images) {
    expect(existsSync(join("public", image.src)), image.src).toBe(true);
    expect(image.alt).not.toBe("");
    expect(image.src.endsWith(".svg"), image.src).toBe(image.kind === "illustration");
  }

  render(<SiteFooter photoCredits={PHOTO_CREDITS} />);
  expect(PHOTO_CREDITS).toHaveLength(images.filter(({ kind }) => kind === "photo").length);
  for (const photo of PHOTO_CREDITS) {
    expect(screen.getByRole("link", { name: photo.title }).getAttribute("href")).toBe(photo.source);
    expect(screen.getByRole("link", { name: photo.license }).getAttribute("href")).toBe(
      photo.licenseUrl,
    );
  }
});
