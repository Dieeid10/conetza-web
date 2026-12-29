import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { PRIVACY_POLICY_VERSION } from "@/lib/policy";
import { submitWaitlist } from "@/server/actions/waitlist";
import { hashIp } from "@/server/ip-hash";

const { rpc, createServiceClient } = vi.hoisted(() => {
  const rpc = vi.fn();
  return { rpc, createServiceClient: vi.fn(() => ({ rpc })) };
});

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createServiceClient }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }),
}));

const values = {
  email: " Ana@Example.com ",
  role: "streamer",
  twitch_login: "@ana_live",
  consent: true,
};

function form(extra: Record<string, string> = {}) {
  const data = new FormData();
  data.set("email", values.email);
  data.set("role", values.role);
  data.set("twitch_login", values.twitch_login);
  data.set("consent", "on");
  for (const [name, value] of Object.entries(extra)) data.set(name, value);
  return data;
}

const databaseReturns = (result: { data?: unknown; error?: unknown }) =>
  rpc.mockReturnValue({
    abortSignal: async () => ({ data: null, error: null, ...result }),
  });
const submit = (data = form()) => submitWaitlist("lista_espera", { status: "idle" }, data);
const lastArguments = () => rpc.mock.lastCall?.[1];

let log: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.stubEnv("IP_HASH_SECRET", "test-secret");
  log = vi.spyOn(console, "error").mockImplementation(() => {});
  databaseReturns({ data: { status: "ok" } });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  rpc.mockReset();
});

test("llama a join_waitlist con la política, el hash de la IP y el motivo ligado", async () => {
  const state = await submitWaitlist(
    "reclamar_canal",
    { status: "idle" },
    form({ reason: "lista_espera", policy_version: "2000-01-01" }),
  );

  expect(state).toEqual({ status: "ok" });
  expect(rpc).toHaveBeenCalledExactlyOnceWith("join_waitlist", {
    p_email: values.email,
    p_role: values.role,
    p_twitch_login: values.twitch_login,
    p_reason: "reclamar_canal",
    p_consent: true,
    p_policy_version: PRIVACY_POLICY_VERSION,
    p_ip_hash: hashIp("203.0.113.7"),
    p_honeypot: false,
  });
});

test("convierte la casilla y el campo trampa en booleanos", async () => {
  const data = form({ website: "https://spam.example" });
  data.delete("consent");
  await submit(data);
  expect(lastArguments()).toMatchObject({ p_consent: false, p_honeypot: true });
});

test("un formulario vacío también llega a la base, para que cuente como intento", async () => {
  await submit(new FormData());
  expect(lastArguments()).toMatchObject({
    p_email: "",
    p_role: "",
    p_twitch_login: "",
    p_consent: false,
    p_honeypot: false,
  });
});

test("devuelve los campos inválidos y lo escrito", async () => {
  databaseReturns({ data: { status: "invalid", fields: ["email"] } });
  expect(await submit()).toEqual({ status: "invalid", fields: ["email"], values });
});

test("devuelve rate_limited con lo escrito", async () => {
  databaseReturns({ data: { status: "rate_limited" } });
  expect(await submit()).toEqual({ status: "rate_limited", values });
});

test("un error de la base no se expone ni deja datos personales en el log", async () => {
  databaseReturns({
    error: { code: "23514", message: "falla con Ana@Example.com", details: "Ana@Example.com" },
  });
  expect(await submit()).toEqual({ status: "error", values });
  expect(log).toHaveBeenCalledOnce();
  expect(JSON.stringify(log.mock.calls)).toContain("23514");
  expect(JSON.stringify(log.mock.calls)).not.toMatch(/example\.com|203\.0\.113\.7/i);
});

test("una respuesta desconocida o la falta de configuración devuelven error", async () => {
  databaseReturns({ data: null });
  expect(await submit()).toEqual({ status: "error", values });

  createServiceClient.mockImplementationOnce(() => {
    throw new Error("Missing environment variable SUPABASE_SERVICE_ROLE_KEY");
  });
  expect(await submit()).toEqual({ status: "error", values });
});
