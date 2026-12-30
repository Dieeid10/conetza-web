import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { WaitlistProvider } from "@/components/waitlist/WaitlistProvider";
import { track } from "@/lib/analytics/track";
import Home from "../app/page";

vi.mock("@/server/actions/waitlist", () => ({ submitWaitlist: vi.fn() }));
vi.mock("@/lib/analytics/track", () => ({ track: vi.fn() }));

const INVITE = "https://discord.gg/ejemplo";

function renderHome(discordUrl = "") {
  vi.stubEnv("DISCORD_INVITE_URL", discordUrl);
  return render(<Home />, { wrapper: WaitlistProvider });
}

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

test("el hero muestra los dos lados, con su ejemplo y sin demos publicadas", () => {
  renderHome();
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Conetza: descubrí creadores y conectá con creadores",
  );
  expect(screen.getByRole("heading", { level: 2, name: "Hoy tengo ganas de ver…" })).toBeDefined();
  expect(screen.getByRole("heading", { level: 2, name: "Conectá con creadores." })).toBeDefined();
  expect(screen.getAllByText("Ejemplo")).toHaveLength(2);
  expect(screen.getAllByText("Muy pronto")).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Anotate en la lista de espera" })).toBeDefined();
});

test("con el enlace configurado, el Discord abre en otra pestaña y registra el clic", () => {
  renderHome(INVITE);
  const link = screen.getByRole("link", { name: /Sumate al Discord\s*Buscá tu collab/ });
  expect(link.getAttribute("href")).toBe(INVITE);
  expect(link.getAttribute("target")).toBe("_blank");
  expect(link.getAttribute("rel")).toContain("noopener");

  link.addEventListener("click", (event) => event.preventDefault());
  fireEvent.click(link);
  expect(track).toHaveBeenCalledExactlyOnceWith({ name: "click", target: "discord" });
});

test("sin el enlace no se menciona el Discord", () => {
  const { container } = renderHome();
  expect(container.innerHTML).not.toMatch(/discord/i);
});

test("el pie enlaza la política y aclara que es para mayores de 18", () => {
  renderHome();
  const footer = screen.getByRole("contentinfo");
  expect(footer.textContent).toContain("solo para mayores de 18");
  expect(
    screen.getByRole("link", { name: "Política de privacidad" }).getAttribute("href"),
  ).toBe("/privacidad");
});
