import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

// Every color and size comes from src/styles/tokens.css (NFR-6).
const DIRECTORIES = ["src/app", "src/components"];
const LOOSE_VALUE =
  /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\brgba?\(|\dpx\b/gi;

const looseValues = (code: string) => code.match(LOOSE_VALUE) ?? [];

const files = DIRECTORIES.flatMap((directory) =>
  readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(tsx?|css)$/.test(file))
    .map((file) => join(directory, file)),
);

test("detecta colores y medidas sueltas", () => {
  for (const code of [
    "color: #fff;",
    'className="bg-[#0E0B22]"',
    "rgb(0 0 0)",
    "rgba(0, 0, 0, 0.5)",
    'className="w-[420px]"',
    "margin: 1.5px",
  ]) {
    expect(looseValues(code), code).not.toEqual([]);
  }
  for (const code of [
    'className="bg-surface p-4 text-h2"',
    'href="#contenido"',
    "var(--color-focus)",
  ]) {
    expect(looseValues(code), code).toEqual([]);
  }
});

test("no hay colores ni medidas fuera de los tokens", () => {
  expect(files).toContain(join("src/app", "globals.css"));

  const found = files.flatMap((file) =>
    looseValues(readFileSync(file, "utf8")).map((value) => `${file}: ${value}`),
  );
  expect(found).toEqual([]);
});
