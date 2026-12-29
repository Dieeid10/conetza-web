import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST } from "@/app/api/events/route";
import { hashIp } from "@/server/ip-hash";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createServiceClient: () => ({ rpc }) }));

const databaseReturns = (error: unknown) =>
  rpc.mockReturnValue({ abortSignal: async () => ({ data: null, error }) });
const post = (body: string) =>
  POST(
    new Request("http://localhost/api/events", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.7" },
      body,
    }),
  );

let log: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.stubEnv("IP_HASH_SECRET", "test-secret");
  vi.stubEnv("TRACK_EVENTS", "true");
  log = vi.spyOn(console, "error").mockImplementation(() => {});
  databaseReturns(null);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  rpc.mockReset();
});

test("guarda el evento limpio con el hash de la IP y responde 204", async () => {
  const response = await post(
    JSON.stringify({ name: "search", section: "buscador", query: "ana@example.com", ip: "x" }),
  );
  expect(response.status).toBe(204);
  expect(rpc).toHaveBeenCalledExactlyOnceWith("log_event", {
    p_name: "search",
    p_props: { section: "buscador", query: "[email]" },
    p_ip_hash: hashIp("203.0.113.7"),
  });
});

test.each(["", "no es json", "null", '{"name":"purchase"}'])(
  "descarta %j sin llamar a la base y responde 204",
  async (body) => {
    expect((await post(body)).status).toBe(204);
    expect(rpc).not.toHaveBeenCalled();
  },
);

test("si la base falla responde 204 y no deja lo buscado en el log", async () => {
  databaseReturns({ code: "22023", message: "falla con terror nocturno" });
  const body = JSON.stringify({ name: "search", section: "buscador", query: "terror nocturno" });
  expect((await post(body)).status).toBe(204);
  expect(log).toHaveBeenCalledOnce();
  expect(JSON.stringify(log.mock.calls)).toContain("22023");
  expect(JSON.stringify(log.mock.calls)).not.toContain("terror");
});

test("sin configuración también responde 204", async () => {
  vi.stubEnv("IP_HASH_SECRET", "");
  expect((await post('{"name":"visit","page":"/"}')).status).toBe(204);
});

test.each([
  { TRACK_EVENTS: "", NODE_ENV: "development", VERCEL_ENV: "", saved: false },
  { TRACK_EVENTS: "", NODE_ENV: "production", VERCEL_ENV: "preview", saved: false },
  { TRACK_EVENTS: "", NODE_ENV: "production", VERCEL_ENV: "production", saved: true },
  { TRACK_EVENTS: "", NODE_ENV: "production", VERCEL_ENV: "", saved: true },
  { TRACK_EVENTS: "true", NODE_ENV: "development", VERCEL_ENV: "", saved: true },
  { TRACK_EVENTS: "false", NODE_ENV: "production", VERCEL_ENV: "production", saved: false },
])("guarda solo en la web publicada o si se activa: %o", async ({ saved, ...env }) => {
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  expect((await post('{"name":"visit","page":"/"}')).status).toBe(204);
  expect(rpc).toHaveBeenCalledTimes(saved ? 1 : 0);
});
