"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { moderateComment } from "@/app/admin/actions";
import { AdminCommentReply } from "@/components/AdminCommentReply";

type PendingComment = {
  id: string;
  post_slug: string;
  display_name: string;
  body: string;
  created_at: string;
};

/**
 * Comment moderation queue for the admin dashboard and reader
 * dashboard. Rendered only for admin profiles (the page checks
 * profiles.is_admin server-side).
 *
 * Approve/reject go through the moderateComment server action, which
 * re-checks is_admin and verifies the row actually changed. The old
 * browser-client update could match zero rows with no error, making
 * a failed approval look successful until the next reload. Load
 * errors and action errors are separate banners, and an action
 * error never hides the queue.
 */
export function ModerationQueue() {
  const router = useRouter();
  const [pending, setPending] = useState<PendingComment[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const client = getSupabaseBrowser();
    let mounted = true;
    if (!client) {
      // Deferred so the effect does not set state synchronously.
      const t = setTimeout(() => {
        if (mounted) setLoadError("Comments are not configured on this site yet.");
      }, 0);
      return () => {
        mounted = false;
        clearTimeout(t);
      };
    }
    // Editorial replies are approved on posting, so they never sit in
    // this queue; parent_id is selected only to keep reply rows out
    // if one is ever set back to pending by hand. Falls back to the
    // old columns until the comment-replies migration has run.
    const load = (withThread: boolean) =>
      client
        .from("comments")
        .select(
          withThread
            ? "id, post_slug, display_name, body, created_at, parent_id, is_editorial"
            : "id, post_slug, display_name, body, created_at",
        )
        .eq("status", "pending")
        .order("created_at", { ascending: true });
    load(true).then(async (first) => {
      const { data, error: fetchError } = first.error ? await load(false) : first;
      if (!mounted) return;
      if (fetchError) setLoadError(fetchError.message);
      else {
        const rows = (data ?? []) as unknown as (PendingComment & {
          parent_id?: string | null;
          is_editorial?: boolean;
        })[];
        setPending(rows.filter((row) => !row.is_editorial && !row.parent_id));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const act = async (id: string, status: "approved" | "rejected") => {
    setBusyId(id);
    setActionError(null);
    setNotice(null);
    const result = await moderateComment(id, status);
    setBusyId(null);
    if (!result.ok) {
      setActionError(result.error ?? "Comment was not changed. Please try again.");
      return;
    }
    setPending((rows) => (rows ?? []).filter((row) => row.id !== id));
    setNotice(
      status === "approved"
        ? "Approved — the comment is now live on the guide."
        : "Rejected — the comment is hidden from the guide.",
    );
    router.refresh();
  };

  if (loadError) {
    return (
      <p role="alert" className="mt-4 border border-line bg-card p-4 text-sm font-medium">
        Could not load the moderation queue: {loadError}
      </p>
    );
  }
  if (pending === null) {
    return <p className="mt-4 text-ink-2">Loading pending comments…</p>;
  }
  return (
    <div className="mt-4">
      {actionError && (
        <p role="alert" className="border border-line bg-card p-4 text-sm font-medium">
          {actionError}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm font-medium">
          {notice}
        </p>
      )}
      {pending.length === 0 ? (
        <p className="max-w-prose leading-relaxed text-ink-2">
          Nothing waiting. New comments will appear here for approval before they show on a
          guide. Comments already approved or rejected are under Recent comments below, where
          they can still be approved, rejected or deleted.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {pending.map((comment) => (
            <li key={comment.id} className="border border-line bg-card p-5">
              <p className="font-semibold">{comment.display_name}</p>
              <p className="mt-0.5 text-sm text-ink-3">
                On{" "}
                <Link prefetch={false} href={`/${comment.post_slug}/`} className="link">
                  {comment.post_slug}
                </Link>{" "}
                ·{" "}
                {new Date(comment.created_at).toLocaleString("en-NG", {
                  day: "numeric",
                  month: "long",
                  hour: "numeric",
                  minute: "2-digit",
                  timeZone: "Africa/Lagos",
                })}
              </p>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-ink-2">
                {comment.body}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyId === comment.id}
                  onClick={() => void act(comment.id, "approved")}
                  className="btn btn-primary !py-2 !px-3 text-sm"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={busyId === comment.id}
                  onClick={() => void act(comment.id, "rejected")}
                  className="btn btn-ghost !py-2 !px-3 text-sm"
                >
                  Reject
                </button>
              </div>
              <AdminCommentReply
                id={comment.id}
                status="pending"
                onPosted={() =>
                  setPending((rows) => (rows ?? []).filter((row) => row.id !== comment.id))
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
