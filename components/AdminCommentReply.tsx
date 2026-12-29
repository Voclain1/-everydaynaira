"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { replyToComment } from "@/app/admin/actions";

/**
 * Reply box for one comment in /admin (waiting queue and recent
 * list). Posts straight away as "EverydayNaira Editorial Desk",
 * approved, indented under the reader's comment on the guide.
 * Replying to a comment still waiting for approval approves it too —
 * the button says so, so there is no surprise.
 */
export function AdminCommentReply({
  id,
  status,
  onPosted,
}: {
  id: string;
  status: string;
  onPosted?: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const waiting = status !== "approved";

  const post = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    const result = await replyToComment(id, body);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "Reply was not posted. Please try again.");
      return;
    }
    setBody("");
    setOpen(false);
    setNotice(
      result.parentApproved
        ? "Approved and replied — both are now live on the guide."
        : "Reply posted — it is live under the comment on the guide.",
    );
    onPosted?.();
    router.refresh();
  };

  if (!open) {
    return (
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn btn-ghost !py-2 !px-3 text-sm"
        >
          Reply as Editorial Desk
        </button>
        {notice && (
          <p role="status" className="mt-3 text-sm font-medium">
            {notice}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mt-4 border border-line bg-paper p-4">
      <label htmlFor={`reply-${id}`} className="label">
        Reply as EverydayNaira Editorial Desk
      </label>
      <textarea
        id={`reply-${id}`}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={2000}
        rows={3}
        autoFocus
        className="field"
        placeholder="Answer like you are talking to the person — short, clear, no fee or link they should not trust."
      />
      <p className="mt-2 text-sm text-ink-3">
        {waiting
          ? "Posting also approves the reader's comment, so the question and your answer show together."
          : "Your reply shows straight away, under this comment on the guide."}{" "}
        {body.length}/2,000
      </p>
      {error && (
        <p role="alert" className="mt-3 border border-line bg-card p-3 text-sm font-medium">
          {error}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || body.trim().length < 2}
          onClick={() => void post()}
          className="btn btn-primary !py-2 !px-3 text-sm"
        >
          {busy ? "Posting…" : waiting ? "Approve & post reply" : "Post reply"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          className="btn btn-ghost !py-2 !px-3 text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
