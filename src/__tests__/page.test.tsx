import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Home from "../app/page";

test("la página inicial muestra la marca y el tagline", () => {
  render(<Home />);
  expect(
    screen.getByRole("heading", { level: 1, name: "conetza" }),
  ).toBeDefined();
  expect(
    screen.getByText("Descubrí creadores. Conectá con creadores."),
  ).toBeDefined();
});
