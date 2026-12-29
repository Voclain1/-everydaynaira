"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type ModerateCommentResult = {
  ok: boolean;
  error?: string;
  status?: string;
};

export type ReplyCommentResult = {
  ok: boolean;
  error?: string;
  replyId?: string;
  parentApproved?: boolean;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EDITORIAL_DESK_NAME = "EverydayNaira Editorial Desk";
const REPLY_MIGRATION = "supabase/migrations/20261229180000_comment_replies.sql";

/**
 * Shared admin gate for comment moderation and replies.
 *
 * The signed-in user's profiles.is_admin is checked with their own
 * session first; only then is the service-role client used
 * (server-only, secret key never sent to the browser). Falls back to
 * the admin's own session, which the comments policies also allow.
 */
async function requireAdmin() {
  const { supabase, user } = await getCurrentUser();
  if (!user || !supabase) {
    return { error: "You are not signed in." } as const;
  }
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    return {
      error: `Could not verify admin access: ${profileError.message}`,
    } as const;
  }
  if (!profile?.is_admin) return { error: "Admin access required." } as const;
  return { db: getSupabaseAdmin() ?? supabase, user } as const;
}

function migrationHint(message: string): string {
  return /parent_id|is_editorial|column .* does not exist|schema cache/i.test(
    message,
  )
    ? ` Run ${REPLY_MIGRATION} in the Supabase SQL editor first, then try again.`
    : /permission denied/i.test(message)
      ? ` Run ${REPLY_MIGRATION} in the Supabase SQL editor, then try again.`
      : "";
}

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
 * The write selects the changed row back and fails loudly unless
 * exactly that comment changed, so a silent no-op can never look
 * like success. service_role needs explicit table grants for this —
 * see supabase/migrations/20261224100000_comment_moderation_grants.sql.
 * Deleting a comment also deletes its Editorial Desk replies
 * (parent_id is ON DELETE CASCADE); deleting an editorial reply
 * itself leaves the reader's comment untouched.
 */
export async function moderateComment(
  id: string,
  action: "approved" | "rejected" | "delete",
): Promise<ModerateCommentResult> {
  if (!UUID_RE.test(id)) return { ok: false, error: "Invalid comment id." };
  if (action !== "approved" && action !== "rejected" && action !== "delete") {
    return { ok: false, error: "Invalid moderation action." };
  }

  const gate = await requireAdmin();
  if ("error" in gate) return { ok: false, error: gate.error };
  const { db } = gate;

  const query =
    action === "delete"
      ? db.from("comments").delete().eq("id", id).select("id, status")
      : db.from("comments").update({ status: action }).eq("id", id).select("id, status");
  const { data, error } = await query;

  if (error) {
    return {
      ok: false,
      error: `Comment was not changed: ${error.message}.${migrationHint(error.message)}`,
    };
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

/**
 * Post an approved Editorial Desk reply under a reader's comment.
 *
 * The reply is a normal comments row with parent_id pointing at the
 * reader's comment, is_editorial = true (readers cannot set this —
 * the insert policy forbids it) and status 'approved', so it shows
 * on the guide straight away, indented under the question.
 *
 * Replying to a comment that is still waiting also approves that
 * comment — a reply with no visible question above it helps nobody.
 * The reply is inserted first; if approving the parent then fails,
 * the reply is deleted again so nothing is left half-done.
 * Replying to an editorial reply attaches to the thread root, so
 * threads stay one level deep.
 */
export async function replyToComment(
  parentId: string,
  body: string,
): Promise<ReplyCommentResult> {
  if (!UUID_RE.test(parentId)) return { ok: false, error: "Invalid comment id." };
  const text = body.trim();
  if (text.length < 2) return { ok: false, error: "Write the reply first." };
  if (text.length > 2000) {
    return { ok: false, error: "Reply is too long — keep it under 2,000 characters." };
  }

  const gate = await requireAdmin();
  if ("error" in gate) return { ok: false, error: gate.error };
  const { db, user } = gate;

  const { data: parent, error: parentError } = await db
    .from("comments")
    .select("id, post_slug, status, parent_id, is_editorial")
    .eq("id", parentId)
    .maybeSingle();
  if (parentError) {
    return {
      ok: false,
      error: `Reply was not posted: ${parentError.message}.${migrationHint(parentError.message)}`,
    };
  }
  if (!parent) {
    return { ok: false, error: "That comment no longer exists. Reload the page." };
  }

  // One level deep: a reply to an editorial reply joins the same thread.
  const threadRootId =
    parent.is_editorial && parent.parent_id ? parent.parent_id : parent.id;

  let rootStatus = parent.status as string;
  if (threadRootId !== parent.id) {
    const { data: root } = await db
      .from("comments")
      .select("status")
      .eq("id", threadRootId)
      .maybeSingle();
    rootStatus = (root?.status as string) ?? rootStatus;
  }

  const { data: inserted, error: insertError } = await db
    .from("comments")
    .insert({
      post_slug: parent.post_slug,
      user_id: user.id,
      guest_name: null,
      display_name: EDITORIAL_DESK_NAME,
      body: text,
      status: "approved",
      parent_id: threadRootId,
      is_editorial: true,
    })
    .select("id")
    .single();
  if (insertError || !inserted) {
    const message = insertError?.message ?? "no row was inserted";
    return {
      ok: false,
      error: `Reply was not posted: ${message}.${migrationHint(message)}`,
    };
  }

  let parentApproved = false;
  if (rootStatus !== "approved") {
    const { data: approved, error: approveError } = await db
      .from("comments")
      .update({ status: "approved" })
      .eq("id", threadRootId)
      .select("id, status");
    if (approveError || !approved || approved.length === 0) {
      // Roll the reply back rather than leave it under a hidden question.
      await db.from("comments").delete().eq("id", inserted.id);
      return {
        ok: false,
        error:
          "Reply was not posted — the reader's comment could not be approved. Reload the page and try again.",
      };
    }
    parentApproved = true;
  }

  revalidatePath("/admin/");
  revalidatePath("/dashboard/");
  revalidatePath(`/${parent.post_slug}/`);
  return { ok: true, replyId: inserted.id as string, parentApproved };
}
