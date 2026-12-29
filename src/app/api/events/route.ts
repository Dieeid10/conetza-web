import { sanitizeEvent } from "@/lib/analytics/sanitize";
import { createServiceClient } from "@/lib/supabase/server";
import { getClientIp } from "@/server/client-ip";
import { hashIp } from "@/server/ip-hash";

const TIMEOUT_MS = 5_000;

/**
 * Only the published site saves events, so development and previews do not mix with the real
 * metrics. TRACK_EVENTS=true or false overrides it.
 */
function isTrackingEnabled(): boolean {
  if (process.env.TRACK_EVENTS) return process.env.TRACK_EVENTS === "true";
  return process.env.NODE_ENV === "production" && process.env.VERCEL_ENV !== "preview";
}

/** Saves an anonymous event. Always answers 204, even if it fails (AC-17.6). */
export async function POST(request: Request): Promise<Response> {
  if (!isTrackingEnabled()) return new Response(null, { status: 204 });

  try {
    const event = sanitizeEvent(await request.json().catch(() => null));
    if (event) {
      const { name, ...props } = event;
      const { error } = await createServiceClient()
        .rpc("log_event", {
          p_name: name,
          p_props: props,
          p_ip_hash: hashIp(getClientIp(request.headers)),
        })
        .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
      // Only the code: the message can quote what the visitor searched for.
      if (error) throw new Error(`log_event failed (${error.code || "no code"})`);
    }
  } catch (error) {
    console.error("[events]", error instanceof Error ? error.message : "unknown error");
  }
  return new Response(null, { status: 204 });
}
