import type { WaitlistReason } from "@/lib/validation/waitlist";

// Same closed list as `log_event` in conetza-supabase, which is the one that enforces it.
const SOURCES = ["x", "ig", "tiktok", "twitch", "discord"];
const SECTIONS = ["buscador", "collab", "artistas"] as const;
const REASONS: readonly WaitlistReason[] = ["lista_espera", "reclamar_canal"];
const MAX_LENGTH = 100;

export type DemoEvent =
  | { name: "visit"; page: string; source?: string }
  | { name: "search"; section: (typeof SECTIONS)[number]; query: string }
  | { name: "click"; target: "waitlist"; reason: WaitlistReason }
  | { name: "click"; target: "discord" };

/** Count characters like Postgres, not UTF-16 units. */
const fits = (value: string) => [...value].length <= MAX_LENGTH;

/** Replaces emails first and cuts later, so the cut cannot leave half an email behind. */
export function sanitizeQuery(query: string): string {
  const clean = query.replace(/[^\s@]+@[^\s@]+/g, "[email]");
  return [...clean].slice(0, MAX_LENGTH).join("");
}

/** Known network or, if it came from another site, only its domain (AC-17.2). */
export function visitSource({
  search,
  referrer,
  host,
}: {
  search: string;
  referrer: string;
  host: string;
}): string | undefined {
  const utm = new URLSearchParams(search).get("utm_source");
  if (utm && SOURCES.includes(utm)) return utm;

  const referrerHost = URL.canParse(referrer) ? new URL(referrer).host : "";
  if (!referrerHost || referrerHost === host) return undefined;
  const source = `ref:${referrerHost}`;
  return isSource(source) ? source : undefined;
}

const isSource = (value: string) =>
  SOURCES.includes(value) || (/^ref:[a-z0-9.-]+(:[0-9]+)?$/.test(value) && fits(value));

/**
 * Turns anything into a valid event or `null`. It builds the result key by key, so nothing
 * outside the closed list gets through (AC-17.5).
 */
export function sanitizeEvent(input: unknown): DemoEvent | null {
  if (typeof input !== "object" || input === null) return null;
  const event = input as Record<string, unknown>;

  switch (event.name) {
    case "visit": {
      const { page, source } = event;
      if (typeof page !== "string" || !/^\/[^\s?#@]*$/.test(page) || !fits(page)) return null;
      return typeof source === "string" && isSource(source)
        ? { name: "visit", page, source }
        : { name: "visit", page };
    }
    case "search": {
      const section = SECTIONS.find((value) => value === event.section);
      if (!section || typeof event.query !== "string") return null;
      return { name: "search", section, query: sanitizeQuery(event.query) };
    }
    case "click": {
      if (event.target === "discord") return { name: "click", target: "discord" };
      const reason = REASONS.find((value) => value === event.reason);
      if (event.target !== "waitlist" || !reason) return null;
      return { name: "click", target: "waitlist", reason };
    }
    default:
      return null;
  }
}
