import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test } from "vitest";
import PrivacyPage, { metadata } from "@/app/privacidad/page";
import { PRIVACY_POLICY_VERSION } from "@/lib/policy";

beforeEach(() => void render(<PrivacyPage />));
afterEach(cleanup);

test.each([
  ["los datos que se piden", /email, qué hacés \(tu rol\) y, si querés, tu usuario de Twitch/],
  ["el motivo de la inscripción", /guardamos por qué te anotaste/],
  ["mayores de 18 y borrado de menores", /mayores de 18 años.*menor, borramos sus datos/],
  ["los eventos anónimos", /visitas, búsquedas con el texto buscado, clics y la red.*No incluyen tu IP y no usamos cookies/],
  ["el uso temporal de la IP", /forma temporal, para frenar abusos, y Conetza no la guarda/],
  ["los registros de Vercel y su retención", /Vercel.*registros técnicos durante 1 hora como máximo/],
  ["para qué se usan", /avisarte cuando lancemos y para medir cuánto interés/],
  ["dónde se guardan", /En Supabase/],
  ["que no se venden ni se comparten", /No los vendemos ni los compartimos con terceros/],
  ["la etapa de validación", /versión de la etapa de validación.*reemplazar por la política completa/],
])("la política dice %s (AC-3.2, AC-3.3)", (_, text) => {
  expect(screen.getByRole("main").textContent).toMatch(text);
});

test("muestra la fecha de vigencia y cómo pedir la baja", () => {
  const [year, , day] = PRIVACY_POLICY_VERSION.split("-");
  expect(screen.getByRole("main").textContent).toMatch(
    new RegExp(`Vigente desde el ${Number(day)} de \\p{L}+ de ${year}`, "u"),
  );
  expect(screen.getByRole("link", { name: "conetza.app@gmail.com" }).getAttribute("href")).toBe(
    "mailto:conetza.app@gmail.com",
  );
});

test("tiene un solo título principal, el pie y la vuelta al inicio", () => {
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Política de privacidad");
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(7);
  const footer = screen.getByRole("contentinfo").textContent;
  expect(footer).toContain("solo para mayores de 18");
  expect(footer).not.toContain("Foto de");
  expect(screen.getByRole("link", { name: "conetza" }).getAttribute("href")).toBe("/");
});

test("tiene título, descripción y vista previa propios, en español (NFR-9)", () => {
  expect(metadata.title).toBe("Política de privacidad");
  expect(metadata.openGraph).toMatchObject({
    title: "Política de privacidad | Conetza",
    description: metadata.description,
    locale: "es_AR",
    images: [{ url: "/og.png" }],
  });
});
