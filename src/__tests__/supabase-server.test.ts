import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createServiceClient } from "@/lib/supabase/server";

vi.mock("server-only", () => ({}));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://localhost:54321");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-key");
});
afterEach(() => vi.unstubAllEnvs());

test("crea el cliente con las variables del servidor", () => {
  expect(createServiceClient().rpc).toBeTypeOf("function");
});

test.each(["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"])(
  "sin %s falla con un mensaje claro",
  (name) => {
    vi.stubEnv(name, "");
    expect(() => createServiceClient()).toThrow(name);
  },
);
