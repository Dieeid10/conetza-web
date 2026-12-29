// Same rules as `join_waitlist` in conetza-supabase. Here they only give feedback before
// sending: the database is the one that enforces them. Change both together.

export const WAITLIST_ROLES = [
  "streamer",
  "vtuber",
  "artist",
  "editor",
  "widgets",
  "viewer",
] as const;

export type WaitlistReason = "lista_espera" | "reclamar_canal";
export type WaitlistField = "email" | "role" | "twitch_login" | "consent";

/** What the visitor typed, untouched, to fill the form again after an error (AC-2.8). */
export type WaitlistValues = {
  email: string;
  role: string;
  twitch_login: string;
  consent: boolean;
};

export type WaitlistState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "invalid"; fields: WaitlistField[]; values: WaitlistValues }
  | { status: "rate_limited"; values: WaitlistValues }
  | { status: "error"; values: WaitlistValues };

/** Reads the form as typed. Shared by the browser and the Server Action. */
export function readWaitlistValues(form: FormData): WaitlistValues {
  const text = (name: WaitlistField) => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    email: text("email"),
    role: text("role"),
    twitch_login: text("twitch_login"),
    consent: form.get("consent") === "on",
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX_LENGTH = 254;
const TWITCH_LOGIN = /^[A-Za-z0-9_]{4,25}$/;

/** Only spaces, like `btrim` in Postgres (`String.trim` also removes tabs and line breaks). */
const trimSpaces = (value: string) => value.replace(/^ +| +$/g, "");

/** Returns the fields with errors, in the order of the form; empty if everything is valid. */
export function validateWaitlist(
  values: WaitlistValues,
  reason: WaitlistReason,
): WaitlistField[] {
  const email = trimSpaces(values.email);
  const twitchLogin = trimSpaces(values.twitch_login).replace(/^@/, "");
  const invalid: WaitlistField[] = [];

  // Spread to count characters like Postgres, not UTF-16 units.
  if (!EMAIL.test(email) || [...email].length > EMAIL_MAX_LENGTH) {
    invalid.push("email");
  }
  if (!WAITLIST_ROLES.some((role) => role === values.role)) {
    invalid.push("role");
  }
  if (twitchLogin ? !TWITCH_LOGIN.test(twitchLogin) : reason === "reclamar_canal") {
    invalid.push("twitch_login");
  }
  if (!values.consent) {
    invalid.push("consent");
  }
  return invalid;
}
