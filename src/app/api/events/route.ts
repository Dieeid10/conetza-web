import { sanitizeEvent } from "@/lib/analytics/sanitize";
import { createServiceClient } from "@/lib/supabase/server";
import { getClientIp } from "@/server/client-ip";
import { hashIp } from "@/server/ip-hash";

const TIMEOUT_MS = 5_000;

/** Saves an anonymous event. Always answers 204, even if it fails (AC-17.6). */
export async function POST(request: Request): Promise<Response> {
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
