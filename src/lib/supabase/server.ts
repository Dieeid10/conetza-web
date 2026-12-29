import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Supabase client with the service key, which bypasses RLS: only for calling
 * `join_waitlist` and `log_event` from the server (D16).
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url) throw new Error("Missing environment variable NEXT_PUBLIC_SUPABASE_URL");
  if (!key) throw new Error("Missing environment variable SUPABASE_SERVICE_ROLE_KEY");

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
