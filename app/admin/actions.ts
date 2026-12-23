"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type ModerateCommentResult = {
  ok: boolean;
  error?: string;
  status?: string;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Approve, reject or delete one comment.
 *
 * Why a server action instead of the browser client: the old queue
 * updated comments straight from the browser, so approval depended on
 * the reader-session RLS path (authenticated grant + is_admin()
 * policy) and — worse — an update that matched zero rows came back
 * with no error, so the queue removed the comment from the screen
 * even though nothing had changed in the database.
 *
 * Here the signed-in user's profiles.is_admin is checked with their
 * own session first; only then is the service-role client used
 * (server-only, secret key never sent to the browser). The write
 * selects the changed row back and fails loudly unless exactly that
 * comment changed, so a silent no-op can never look like success.
 * service_role needs explicit table grants for this — see
 * supabase/migrations/20261224100000_comment_moderation_grants.sql.
 */
export async function moderateComment(
  id: string,
  action: "approved" | "rejected" | "delete",
): Promise<ModerateCommentResult> {
  if (!UUID_RE.test(id)) return { ok: false, error: "Invalid comment id." };
  if (action !== "approved" && action !== "rejected" && action !== "delete") {
    return { ok: false, error: "Invalid moderation action." };
  }

  const { supabase, user } = await getCurrentUser();
  if (!user || !supabase) return { ok: false, error: "You are not signed in." };

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    return { ok: false, error: `Could not verify admin access: ${profileError.message}` };
  }
  if (!profile?.is_admin) return { ok: false, error: "Admin access required." };

  // Prefer the service-role client (bypasses RLS, needs the grants
  // migration); fall back to the admin's own session, which the
  // comments update/delete policies also allow.
  const db = getSupabaseAdmin() ?? supabase;

  const query =
    action === "delete"
      ? db.from("comments").delete().eq("id", id).select("id, status")
      : db.from("comments").update({ status: action }).eq("id", id).select("id, status");
  const { data, error } = await query;

  if (error) {
    const hint = /permission denied/i.test(error.message)
      ? " Run supabase/migrations/20261224100000_comment_moderation_grants.sql in the Supabase SQL editor, then try again."
      : "";
    return { ok: false, error: `Comment was not changed: ${error.message}.${hint}` };
  }
  if (!data || data.length === 0) {
    return {
      ok: false,
      error:
        "Comment was not changed — no matching row was updated. Reload the page and try again.",
    };
  }

  revalidatePath("/admin/");
  revalidatePath("/dashboard/");
  return { ok: true, status: action === "delete" ? "deleted" : action };
}
