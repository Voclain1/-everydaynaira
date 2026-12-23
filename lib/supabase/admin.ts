import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseUrl } from "./config";

/**
 * Service-role client for the owner admin dashboard ONLY.
 * Server-only: the secret key never reaches the browser.
 * Callers MUST verify profiles.is_admin for the signed-in user first —
 * this client bypasses RLS by design.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const url = getSupabaseUrl();
  if (!secretKey || !url) return null;
  return createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
