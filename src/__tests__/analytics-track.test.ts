import { afterEach, beforeEach, expect, test, vi } from "vitest";

const sendBeacon = vi.fn();
const fetchMock = vi.fn();
let track: typeof import("@/lib/analytics/track").track;

beforeEach(async () => {
  sendBeacon.mockReset().mockReturnValue(true);
  fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetchMock);
  Object.defineProperty(navigator, "sendBeacon", { value: sendBeacon, configurable: true });
  history.replaceState(null, "", "/?utm_source=twitch");
  // A new copy of the module is a new page load.
  vi.resetModules();
  ({ track } = await import("@/lib/analytics/track"));
});
afterEach(() => vi.unstubAllGlobals());

const sent = () => sendBeacon.mock.calls.map(([, body]) => JSON.parse(body));

test("manda el origen solo en la primera visita de la carga", () => {
  track({ name: "visit", page: "/" });
  track({ name: "visit", page: "/privacidad" });
  expect(sendBeacon.mock.calls[0][0]).toBe("/api/events");
  expect(sent()).toEqual([
    { name: "visit", page: "/", source: "twitch" },
    { name: "visit", page: "/privacidad" },
  ]);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("un email buscado no sale del navegador", () => {
  track({ name: "search", section: "buscador", query: "ana@example.com" });
  expect(sent()).toEqual([{ name: "search", section: "buscador", query: "[email]" }]);
});

test("si sendBeacon no acepta el evento usa fetch con keepalive", () => {
  sendBeacon.mockReturnValue(false);
  track({ name: "click", target: "discord" });
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/events", {
    method: "POST",
    body: JSON.stringify({ name: "click", target: "discord" }),
    keepalive: true,
  });
});

test("nunca lanza un error", async () => {
  sendBeacon.mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(() => track({ name: "click", target: "discord" })).not.toThrow();

  Object.defineProperty(navigator, "sendBeacon", { value: undefined, configurable: true });
  fetchMock.mockRejectedValue(new Error("offline"));
  expect(() => track({ name: "click", target: "discord" })).not.toThrow();
  expect(fetchMock).toHaveBeenCalledOnce();
});
