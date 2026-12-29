import { expect, test } from "vitest";
import { PRIVACY_POLICY_VERSION } from "@/lib/policy";
import {
  validateWaitlist,
  WAITLIST_ROLES,
  type WaitlistValues,
} from "@/lib/validation/waitlist";

const valid: WaitlistValues = {
  email: "ana@example.com",
  role: "viewer",
  twitch_login: "",
  consent: true,
};
const validate = (
  values: Partial<WaitlistValues>,
  reason: "lista_espera" | "reclamar_canal" = "lista_espera",
) => validateWaitlist({ ...valid, ...values }, reason);

test("acepta una inscripción válida con cada rol", () => {
  for (const role of WAITLIST_ROLES) expect(validate({ role })).toEqual([]);
});

test("email: formato, espacios y largo máximo de 254", () => {
  expect(validate({ email: "  ana@example.com " })).toEqual([]);
  expect(validate({ email: "a".repeat(242) + "@example.com" })).toEqual([]);
  for (const email of [
    "",
    "sin-arroba",
    "a b@example.com",
    "ana@example",
    "a".repeat(243) + "@example.com",
  ]) {
    expect(validate({ email }), email).toEqual(["email"]);
  }
});

test("rol: obligatorio y de la lista", () => {
  expect(validate({ role: "" })).toEqual(["role"]);
  expect(validate({ role: "admin" })).toEqual(["role"]);
});

test("usuario de Twitch: opcional, de 4 a 25 caracteres y sin la '@' inicial", () => {
  for (const twitch_login of ["", "  ", "@", "ana_", "@ana_live", " @ana_live ", "a".repeat(25)]) {
    expect(validate({ twitch_login }), twitch_login).toEqual([]);
  }
  for (const twitch_login of ["ana", "@ana", "@@ana_live", "con-guion", "añañá", "a".repeat(26)]) {
    expect(validate({ twitch_login }), twitch_login).toEqual(["twitch_login"]);
  }
});

test("usuario de Twitch: obligatorio para reclamar un canal", () => {
  expect(validate({ twitch_login: "" }, "reclamar_canal")).toEqual(["twitch_login"]);
  expect(validate({ twitch_login: "@" }, "reclamar_canal")).toEqual(["twitch_login"]);
  expect(validate({ twitch_login: "ana_live" }, "reclamar_canal")).toEqual([]);
});

test("exige la casilla y devuelve todos los campos con error", () => {
  expect(validate({ consent: false })).toEqual(["consent"]);
  expect(validate({ email: "", role: "", twitch_login: "x", consent: false })).toEqual([
    "email",
    "role",
    "twitch_login",
    "consent",
  ]);
});

test("la versión de la política es una fecha válida y no futura", () => {
  expect(new Date(PRIVACY_POLICY_VERSION).toISOString().slice(0, 10)).toBe(PRIVACY_POLICY_VERSION);
  expect(Date.parse(PRIVACY_POLICY_VERSION)).toBeLessThanOrEqual(Date.now());
});
