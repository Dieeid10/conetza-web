import "server-only";
import { isIP } from "node:net";

const DEFAULT_HEADER = "x-forwarded-for";
/** Shared by every request without a usable IP (local development, E2E). */
const FALLBACK = "local";

/**
 * The only function that reads the visitor's IP. Never store or log the result:
 * pass it straight to `hashIp`.
 */
export function getClientIp(headers: Pick<Headers, "get">): string {
  const header = process.env.CLIENT_IP_HEADER || DEFAULT_HEADER;
  const ip = headers.get(header)?.split(",")[0].trim().replace(/%.*$/, "") ?? "";

  switch (isIP(ip)) {
    case 4:
      return ip;
    case 6:
      return normalizeIpv6(ip);
    default:
      return FALLBACK;
  }
}

/** One connection controls a whole /64, so the limit applies to the prefix. */
function normalizeIpv6(ip: string): string {
  const groups = expandIpv6(ip);

  // IPv4-mapped (::ffff:1.2.3.4): otherwise every IPv4 visitor would share one /64.
  if (groups.slice(0, 5).every((group) => group === "0") && groups[5] === "ffff") {
    return groups
      .slice(6)
      .map((group) => parseInt(group, 16))
      .flatMap((value) => [value >> 8, value & 0xff])
      .join(".");
  }

  return `${groups.slice(0, 4).join(":")}::/64`;
}

/** The URL parser gives the canonical form (lowercase, no leading zeros); this fills in the `::`. */
function expandIpv6(ip: string): string[] {
  const canonical = new URL(`http://[${ip}]`).hostname.slice(1, -1);
  const [head, tail] = canonical
    .split("::")
    .map((part) => (part ? part.split(":") : []));
  if (!tail) return head;
  return [...head, ...Array(8 - head.length - tail.length).fill("0"), ...tail];
}
