"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Landing page for the confirmation link in the email. The token is
 * posted to the server (mail scanners that merely fetch this page do
 * not use the link up), then scrubbed from the address bar.
 */
function VerifyEmail() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [state, setState] = useState<"working" | "done" | "failed">("working");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    window.history.replaceState(null, "", "/verify-email/");
    if (!token) {
      setState("failed");
      return;
    }
    fetch("/api/auth/verify-email/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((res) => res.json())
      .then((data) => setState(data?.ok ? "done" : "failed"))
      .catch(() => setState("failed"));
  }, [token]);

  return (
    <div className="wrap py-14 md:py-20">
      <div className="mx-auto max-w-xl border border-ink bg-card p-6 sm:p-8">
        {state === "working" && (
          <>
            <h1 className="display text-[2rem]">Confirming your email…</h1>
            <p className="mt-3 leading-relaxed text-ink-2">One moment, please.</p>
          </>
        )}
        {state === "done" && (
          <>
            <h1 className="display text-[2rem]">Email confirmed</h1>
            <p className="mt-3 leading-relaxed text-ink-2">
              Thank you. Your email address is confirmed, so password-reset and account emails will
              reach you.
            </p>
            <Link prefetch={false} href="/dashboard/" className="btn btn-primary mt-6">
              Go to your dashboard
            </Link>
          </>
        )}
        {state === "failed" && (
          <>
            <h1 className="display text-[2rem]">That link did not work</h1>
            <p className="mt-3 leading-relaxed text-ink-2">
              The link may have expired or already been used. Sign in and use the note on your
              dashboard to send yourself a fresh one. Your account still works in the meantime.
            </p>
            <Link prefetch={false} href="/dashboard/" className="btn btn-primary mt-6">
              Go to your dashboard
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmail />
    </Suspense>
  );
}
