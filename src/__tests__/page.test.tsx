import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { WaitlistProvider } from "@/components/waitlist/WaitlistProvider";
import Home from "../app/page";

vi.mock("@/server/actions/waitlist", () => ({ submitWaitlist: vi.fn() }));

test("la página inicial muestra la marca y el tagline", () => {
  render(<Home />, { wrapper: WaitlistProvider });
  expect(
    screen.getByRole("heading", { level: 1, name: "conetza" }),
  ).toBeDefined();
  expect(
    screen.getByText("Descubrí creadores. Conectá con creadores."),
  ).toBeDefined();
});
