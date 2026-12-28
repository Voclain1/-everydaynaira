"use client";

import { useState } from "react";

/**
 * Friendly dashboard note for readers who have not confirmed their
 * email address yet. It stays until they click the link in their
 * inbox; it never blocks anything.
 */
export function EmailVerificationBanner({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "too-soon" | "failed">("idle");

  const resend = async () => {
    setState("sending");
    try {
      const res = await fetch("/api/auth/verification/", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (data?.status === "sent" || data?.status === "already-verified") setState("sent");
      else if (data?.status === "too-soon") setState("too-soon");
      else setState("failed");
    } catch {
      setState("failed");
    }
  };

  return (
    <section
      aria-label="Confirm your email address"
      className="mt-8 border border-line bg-card p-5 sm:p-6"
    >
      <p className="font-semibold">Please confirm your email address</p>
      <p className="mt-2 max-w-prose leading-relaxed text-ink-2">
        We sent a confirmation link to <strong className="text-ink">{email}</strong>. Click it so
        password-reset and account emails can always reach you. You can keep using your account in
        the meantime — nothing is locked. If you cannot find the email, please check your spam or
        junk folder.
      </p>
      {state === "sent" ? (
        <p className="mt-4 text-sm font-medium" role="status">
          Sent. Please check your inbox — and your spam folder, just in case.
        </p>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={resend}
            disabled={state === "sending"}
            className="btn btn-primary !py-2.5 text-sm"
          >
            {state === "sending" ? "Sending…" : "Resend confirmation email"}
          </button>
          {state === "too-soon" && (
            <p className="text-sm text-ink-2" role="status">
              We sent one recently. Please wait a minute before asking again.
            </p>
          )}
          {state === "failed" && (
            <p className="text-sm text-danger" role="alert">
              That did not send. Please try again shortly.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
