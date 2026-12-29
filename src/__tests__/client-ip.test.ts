import { afterEach, expect, test, vi } from "vitest";
import { getClientIp } from "@/server/client-ip";

vi.mock("server-only", () => ({}));
afterEach(() => vi.unstubAllEnvs());

const ipFrom = (value: string, header = "x-forwarded-for") =>
  getClientIp(new Headers({ [header]: value }));

test("usa la primera IP de x-forwarded-for", () => {
  expect(ipFrom("203.0.113.7")).toBe("203.0.113.7");
  expect(ipFrom(" 203.0.113.7 , 10.0.0.1")).toBe("203.0.113.7");
});

test("respeta CLIENT_IP_HEADER e ignora el header por defecto", () => {
  vi.stubEnv("CLIENT_IP_HEADER", "cf-connecting-ip");
  expect(
    getClientIp(
      new Headers({
        "cf-connecting-ip": "203.0.113.7",
        "x-forwarded-for": "198.51.100.1",
      }),
    ),
  ).toBe("203.0.113.7");
  expect(ipFrom("198.51.100.1")).toBe("local");
});

test("normaliza IPv6 a su prefijo /64", () => {
  expect(ipFrom("2001:db8:1:2:aaaa:bbbb:cccc:dddd")).toBe("2001:db8:1:2::/64");
  expect(ipFrom("2001:0DB8:0001:0002::1")).toBe("2001:db8:1:2::/64");
  expect(ipFrom("2001:db8::1")).toBe("2001:db8:0:0::/64");
  expect(ipFrom("2001:db8:1:3::1")).not.toBe(ipFrom("2001:db8:1:2::1"));
  expect(ipFrom("::1")).toBe("0:0:0:0::/64");
});

test("trata una IPv4 dentro de IPv6 como IPv4", () => {
  expect(ipFrom("::ffff:203.0.113.7")).toBe("203.0.113.7");
});

test("sin una IP utilizable devuelve 'local'", () => {
  expect(getClientIp(new Headers())).toBe("local");
  expect(ipFrom("")).toBe("local");
  expect(ipFrom("unknown")).toBe("local");
});
