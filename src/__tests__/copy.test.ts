import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { expect, test } from "vitest";

// Words that Conetza never shows (RN-13, NFR-8, brand guide).
const FORBIDDEN =
  /(?<!\p{L})(?:chico|pequeño|bajo rendimiento|like|match|datos de twitch)(?!\p{L})/giu;

/** Visible text of a component: JSX text and strings, without imports or class names. */
function visibleText(code: string): string[] {
  const texts: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isJsxAttribute(node) && node.name.getText() === "className") return;
    if (ts.isJsxText(node) || ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
      texts.push(node.text.replace(/\s+/g, " "));
    }
    node.forEachChild(visit);
  };
  visit(ts.createSourceFile("file.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
  return texts;
}

const forbiddenWords = (code: string) =>
  visibleText(code).flatMap((text) => text.match(FORBIDDEN) ?? []);

test("detecta las palabras prohibidas solo en el texto visible", () => {
  for (const code of [
    "<p>Un canal chico</p>",
    "<p>Canal Pequeño.</p>",
    "<p>De bajo\n  rendimiento</p>",
    "<p>Dale like</p>",
    '<img alt="Es un match" />',
    'const title = "Datos de Twitch";',
    "<p>{`${name}: match`}</p>",
  ]) {
    expect(forbiddenWords(code), code).toHaveLength(1);
  }
  for (const code of [
    "<p>Achicó la imagen y likeó</p>",
    "const match = text.match(pattern);",
    'import { match } from "./match";',
    "// like this",
  ]) {
    expect(forbiddenWords(code), code).toEqual([]);
  }
});

test("la interfaz no usa palabras prohibidas", () => {
  const files = ["src/app", "src/components"].flatMap((directory) =>
    readdirSync(directory, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".tsx"))
      .map((file) => join(directory, file)),
  );
  expect(files).toContain(join("src/components/landing", "Hero.tsx"));

  const found = files.flatMap((file) =>
    forbiddenWords(readFileSync(file, "utf8")).map((word) => `${file}: ${word}`),
  );
  expect(found).toEqual([]);
});
