import "server-only";
import { createHmac } from "node:crypto";

/**
 * Irreversible hash of an IP with a key that changes every UTC day (AC-2.12).
 * It only feeds the rate limits of `join_waitlist` and `log_event`.
 */
export function hashIp(ip: string): string {
  const secret = process.env.IP_HASH_SECRET;
  if (!secret) throw new Error("Missing environment variable IP_HASH_SECRET");

  const day = new Date().toISOString().slice(0, 10);
  const dailyKey = createHmac("sha256", secret).update(day).digest();
  return createHmac("sha256", dailyKey).update(ip).digest("hex");
}
