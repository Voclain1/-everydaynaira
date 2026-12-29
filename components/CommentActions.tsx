"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { moderateComment } from "@/app/admin/actions";
import { AdminCommentReply } from "@/components/AdminCommentReply";

/**
 * Approve / reject / delete controls for one comment in the admin
 * "Recent comments" list. Every status gets the actions that still
 * make sense for it — a rejected comment can be approved, an
 * approved one can be taken down — so there is never a comment on
 * screen with no way to act on it. Failures show in a banner here
 * instead of silently doing nothing.
 */
export function CommentActions({
  id,
  status,
  isEditorial = false,
}: {
  id: string;
  status: string;
  isEditorial?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const act = async (action: "approved" | "rejected" | "delete") => {
    if (
      action === "delete" &&
      !window.confirm(
        isEditorial
          ? "Delete this Editorial Desk reply permanently? The reader's comment stays."
          : "Delete this comment permanently? Any Editorial Desk reply under it goes too.",
      )
    ) {
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    const result = await moderateComment(id, action);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "Comment was not changed. Please try again.");
      return;
    }
    setNotice(
      action === "approved"
        ? "Approved — the comment is now live on the guide."
        : action === "rejected"
          ? "Rejected — the comment is hidden from the guide."
          : "Comment deleted.",
    );
    router.refresh();
  };

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        {status !== "approved" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void act("approved")}
            className="btn btn-primary !py-2 !px-3 text-sm"
          >
            Approve
          </button>
        )}
        {status !== "rejected" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void act("rejected")}
            className="btn btn-ghost !py-2 !px-3 text-sm"
          >
            Reject
          </button>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => void act("delete")}
          className="btn btn-ghost !py-2 !px-3 text-sm"
        >
          {isEditorial ? "Delete reply" : "Delete"}
        </button>
      </div>
      {!isEditorial && <AdminCommentReply id={id} status={status} />}
      {error && (
        <p role="alert" className="mt-3 border border-line bg-card p-3 text-sm font-medium">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-3 text-sm font-medium">
          {notice}
        </p>
      )}
    </div>
  );
}
