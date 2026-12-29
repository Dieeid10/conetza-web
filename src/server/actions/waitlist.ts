"use server";

import { headers } from "next/headers";
import { PRIVACY_POLICY_VERSION } from "@/lib/policy";
import { createServiceClient } from "@/lib/supabase/server";
import type {
  WaitlistReason,
  WaitlistState,
  WaitlistValues,
} from "@/lib/validation/waitlist";
import { getClientIp } from "@/server/client-ip";
import { hashIp } from "@/server/ip-hash";

const TIMEOUT_MS = 8_000;

/**
 * Saves a sign-up. `reason` is bound by the page, not a form field (AC-8.4).
 * It does not validate before calling the database: invalid attempts count too (AC-2.11).
 */
export async function submitWaitlist(
  reason: WaitlistReason,
  _previous: WaitlistState,
  form: FormData,
): Promise<WaitlistState> {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };
  const values: WaitlistValues = {
    email: text("email"),
    role: text("role"),
    twitch_login: text("twitch_login"),
    consent: form.get("consent") === "on",
  };

  try {
    const { data, error } = await createServiceClient()
      .rpc("join_waitlist", {
        p_email: values.email,
        p_role: values.role,
        p_twitch_login: values.twitch_login,
        p_reason: reason,
        p_consent: values.consent,
        p_policy_version: PRIVACY_POLICY_VERSION,
        p_ip_hash: hashIp(getClientIp(await headers())),
        p_honeypot: text("website") !== "",
      })
      .abortSignal(AbortSignal.timeout(TIMEOUT_MS));

    // Only the code: the message and details can quote what the visitor typed.
    if (error) throw new Error(`join_waitlist failed (${error.code || "no code"})`);

    switch (data?.status) {
      case "ok":
        return { status: "ok" };
      case "invalid":
        return { status: "invalid", fields: data.fields, values };
      case "rate_limited":
        return { status: "rate_limited", values };
      default:
        throw new Error("join_waitlist returned an unknown status");
    }
  } catch (error) {
    console.error("[waitlist]", error instanceof Error ? error.message : "unknown error");
    return { status: "error", values };
  }
}
