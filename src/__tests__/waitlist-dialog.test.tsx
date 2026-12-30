import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { WaitlistButton } from "@/components/waitlist/WaitlistButton";
import { WaitlistProvider } from "@/components/waitlist/WaitlistProvider";
import type { WaitlistReason, WaitlistState } from "@/lib/validation/waitlist";

const { submitWaitlist, track } = vi.hoisted(() => ({
  submitWaitlist: vi.fn(),
  track: vi.fn(),
}));
vi.mock("@/lib/analytics/track", () => ({ track }));
vi.mock("@/server/actions/waitlist", () => ({ submitWaitlist }));

const DISCORD_URL = "https://discord.gg/test";
const values = { email: "", role: "", twitch_login: "", consent: false };

// jsdom does not implement modal dialogs.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});
beforeEach(() => submitWaitlist.mockResolvedValue({ status: "ok" }));
afterEach(() => {
  cleanup();
  submitWaitlist.mockReset();
  track.mockReset();
});

function open(reason: WaitlistReason = "lista_espera", discordUrl?: string) {
  render(
    <WaitlistProvider discordUrl={discordUrl}>
      <WaitlistButton reason={reason}>Abrir</WaitlistButton>
    </WaitlistProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
}
const email = () => screen.getByLabelText<HTMLInputElement>("Email");
const role = () => screen.getByLabelText<HTMLSelectElement>("¿Qué hacés?");
const twitch = () => screen.getByLabelText<HTMLInputElement>(/^Usuario de Twitch/);
const consent = () => screen.getByRole<HTMLInputElement>("checkbox");
const send = () => fireEvent.click(screen.getByRole("button", { name: "Anotarme" }));

function fill() {
  fireEvent.change(email(), { target: { value: "ana@example.com" } });
  fireEvent.change(role(), { target: { value: "vtuber" } });
  fireEvent.change(twitch(), { target: { value: "@ana_live" } });
  fireEvent.click(consent());
}
function expectTypedValues() {
  expect(email().value).toBe("ana@example.com");
  expect(role().value).toBe("vtuber");
  expect(twitch().value).toBe("@ana_live");
  expect(consent().checked).toBe(true);
}

test("pide email, rol, usuario de Twitch y la casilla sin marcar", () => {
  open();
  expect(screen.getByRole("dialog", { name: "Anotate en la lista de espera" })).toBeDefined();
  expect(email().value).toBe("");
  expect([...role().options].map((option) => option.value)).toEqual([
    "",
    "streamer",
    "vtuber",
    "artist",
    "editor",
    "widgets",
    "viewer",
  ]);
  expect(screen.getByLabelText("Usuario de Twitch (opcional)")).toBeDefined();
  expect(consent().checked).toBe(false);
  expect(
    screen.getByLabelText("Tengo 18 años o más y acepto la política de privacidad"),
  ).toBe(consent());
  expect(
    screen.getByRole("link", { name: "política de privacidad" }).getAttribute("href"),
  ).toBe("/privacidad");
});

test("con errores no envía, los marca en cada campo y enfoca el primero", () => {
  open();
  fireEvent.change(twitch(), { target: { value: "ana" } });
  send();

  expect(submitWaitlist).not.toHaveBeenCalled();
  for (const input of [email(), role(), twitch(), consent()]) {
    expect(input.getAttribute("aria-invalid")).toBe("true");
    const error = document.getElementById(input.getAttribute("aria-describedby")!);
    expect(error?.textContent).toBeTruthy();
  }
  expect(document.activeElement).toBe(email());
});

test("sin la casilla no envía", () => {
  open();
  fill();
  fireEvent.click(consent());
  send();
  expect(submitWaitlist).not.toHaveBeenCalled();
  expect(consent().getAttribute("aria-invalid")).toBe("true");
});

test("deshabilita el botón mientras envía y después confirma", async () => {
  let finish!: (state: WaitlistState) => void;
  submitWaitlist.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  open();
  fill();
  send();

  const button = await screen.findByRole<HTMLButtonElement>("button", { name: "Enviando…" });
  expect(button.disabled).toBe(true);
  finish({ status: "ok" });

  const title = await screen.findByRole("heading", { name: "¡Listo, ya estás en la lista!" });
  await waitFor(() => expect(document.activeElement).toBe(title));
  expect(submitWaitlist).toHaveBeenCalledOnce();
  const [reason, , form] = submitWaitlist.mock.calls[0];
  expect(reason).toBe("lista_espera");
  expect(Object.fromEntries(form)).toEqual({
    email: "ana@example.com",
    role: "vtuber",
    twitch_login: "@ana_live",
    website: "",
    consent: "on",
  });
});

test("la confirmación invita al Discord solo si hay enlace", async () => {
  open("lista_espera", DISCORD_URL);
  fill();
  send();
  const link = await screen.findByRole("link", { name: "Sumarme al Discord" });
  expect(link.getAttribute("href")).toBe(DISCORD_URL);
  expect(link.getAttribute("target")).toBe("_blank");

  cleanup();
  open();
  fill();
  send();
  await screen.findByRole("heading", { name: "¡Listo, ya estás en la lista!" });
  expect(screen.queryByText(/Discord/)).toBeNull();
});

test.each<[string, () => void, RegExp]>([
  ["error", () => submitWaitlist.mockResolvedValue({ status: "error", values }), /Hubo un problema/],
  ["sin conexión", () => submitWaitlist.mockRejectedValue(new Error("offline")), /Hubo un problema/],
  [
    "límite",
    () => submitWaitlist.mockResolvedValue({ status: "rate_limited", values }),
    /muchos intentos seguidos/,
  ],
])("%s: avisa y conserva lo escrito", async (_name, prepare, message) => {
  prepare();
  open();
  fill();
  send();
  await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(message));
  expectTypedValues();
});

test("muestra los errores que devuelve el servidor y conserva lo escrito", async () => {
  submitWaitlist.mockResolvedValue({ status: "invalid", fields: ["twitch_login"], values });
  open();
  fill();
  send();
  // The focus moves in an effect, which can run after the error is already on screen.
  await waitFor(() => expect(document.activeElement).toBe(twitch()));
  expect(twitch().getAttribute("aria-invalid")).toBe("true");
  expectTypedValues();
});

test("el campo trampa queda fuera del teclado y del lector de pantalla", () => {
  open();
  const trap = document.querySelector<HTMLInputElement>('input[name="website"]')!;
  expect(trap.tabIndex).toBe(-1);
  expect(trap.closest('[aria-hidden="true"]')).not.toBeNull();
  expect(screen.queryByRole("textbox", { name: "Sitio web" })).toBeNull();
});

test("reclamar canal: aclara que llega con la versión real y exige el usuario", async () => {
  open("reclamar_canal");
  expect(screen.getByRole("dialog", { name: "Reclamá tu canal" })).toBeDefined();
  expect(screen.getByText(/se habilita con la versión real/)).toBeDefined();

  fill();
  fireEvent.change(twitch(), { target: { value: "" } });
  send();
  expect(submitWaitlist).not.toHaveBeenCalled();
  expect(twitch().getAttribute("aria-invalid")).toBe("true");

  fireEvent.change(twitch(), { target: { value: "ana_live" } });
  send();
  await waitFor(() => expect(submitWaitlist).toHaveBeenCalledOnce());
  expect(submitWaitlist.mock.calls[0][0]).toBe("reclamar_canal");
});

test("al cerrar y volver a abrir empieza vacío", () => {
  open();
  fill();
  fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
  expect(email().value).toBe("");
});

test("la política se abre sobre el formulario y al volver no se pierde nada", () => {
  open();
  fill();
  fireEvent.click(screen.getByRole("link", { name: "política de privacidad" }));

  const policy = screen.getByRole("dialog", { name: "Política de privacidad" });
  expect(document.activeElement?.textContent).toBe("Política de privacidad");
  for (const text of [
    /Vigente desde el .* de 20\d\d/,
    /etapa de validación/,
    /usuario de Twitch/,
    /por qué te anotaste/,
    /mayores de 18/,
    /eventos anónimos/,
    /no usamos cookies/,
    /Vercel/,
    /avisarte cuando lancemos/,
    /Supabase/,
    /No los vendemos/,
    /conetza\.app@gmail\.com/,
  ]) {
    expect(policy.textContent).toMatch(text);
  }

  fireEvent.click(screen.getByRole("button", { name: "Volver al formulario" }));
  expect(screen.queryByRole("dialog", { name: "Política de privacidad" })).toBeNull();
  expect(screen.getByRole("dialog", { name: "Anotate en la lista de espera" })).toBeDefined();
  expectTypedValues();
});

test.each<WaitlistReason>(["lista_espera", "reclamar_canal"])(
  "registra el clic en el botón con su motivo: %s",
  (reason) => {
    open(reason);
    expect(track).toHaveBeenCalledExactlyOnceWith({ name: "click", target: "waitlist", reason });
  },
);

test("registra el clic en el Discord", async () => {
  open("lista_espera", DISCORD_URL);
  fill();
  send();
  const link = await screen.findByRole("link", { name: "Sumarme al Discord" });
  track.mockReset();
  fireEvent.click(link);
  expect(track).toHaveBeenCalledExactlyOnceWith({ name: "click", target: "discord" });
});
