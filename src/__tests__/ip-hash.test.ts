import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { hashIp } from "@/server/ip-hash";

vi.mock("server-only", () => ({}));

const IP = "203.0.113.7";

beforeEach(() => {
  vi.stubEnv("IP_HASH_SECRET", "test-secret");
  vi.useFakeTimers({ now: new Date("2026-12-29T00:00:00Z") });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test("es estable durante el día y cambia al día siguiente (UTC)", () => {
  const hash = hashIp(IP);
  vi.setSystemTime(new Date("2026-12-29T23:59:59Z"));
  expect(hashIp(IP)).toBe(hash);
  vi.setSystemTime(new Date("2026-12-30T00:00:00Z"));
  expect(hashIp(IP)).not.toBe(hash);
});

test("depende de la IP y del secreto, y nunca contiene la IP", () => {
  const hash = hashIp(IP);
  expect(hash).toMatch(/^[0-9a-f]{64}$/);
  expect(hash).not.toContain(IP);
  expect(hashIp("203.0.113.8")).not.toBe(hash);
  vi.stubEnv("IP_HASH_SECRET", "other-secret");
  expect(hashIp(IP)).not.toBe(hash);
});

test("sin IP_HASH_SECRET falla en lugar de usar una clave vacía", () => {
  vi.stubEnv("IP_HASH_SECRET", "");
  expect(() => hashIp(IP)).toThrow("IP_HASH_SECRET");
});
