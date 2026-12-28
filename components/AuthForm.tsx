"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Shared email + password form for /sign-in and /sign-up, plus the
 * Google sign-in button. Google runs through Google Identity Services
 * on our own origin (see GoogleSignInButton) so readers never see a
 * supabase.co URL; email + password below is always available.
 */
export function AuthForm({ mode, next }: { mode: "sign-in" | "sign-up"; next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [resent, setResent] = useState(false);

  if (!isSupabaseConfigured()) {
    return (
      <p className="mt-6 border border-line bg-paper-2 p-4 text-sm leading-relaxed text-ink-2">
        Accounts are not set up yet — we are still connecting the sign-in service. Please check back
        soon.
      </p>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const client = getSupabaseBrowser();
    if (!client) return;
    setBusy(true);
    if (mode === "sign-in") {
      const { error } = await client.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) {
        // Accounts made before soft verification (28 Dec 2026) can
        // still be waiting on the old confirmation link until the
        // rollout unlock runs. Offer a fresh link instead of a raw
        // error.
        if (error.code === "email_not_confirmed" || /not confirmed/i.test(error.message)) {
          setNeedsConfirm(true);
          setError("");
        } else {
          setError(error.message);
        }
        return;
      }
      router.push(next);
      router.refresh();
    } else {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: displayName ? { display_name: displayName } : undefined,
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        setBusy(false);
        setError(error.message);
        return;
      }
      if (data.session) {
        // Soft verification: the reader is in straight away. Ask the
        // server to mail the confirmation link; the dashboard note
        // carries the reminder (and a resend button) until they
        // click it. A failed send never blocks the account.
        await fetch("/api/auth/verification/", { method: "POST" }).catch(() => null);
        setBusy(false);
        router.push(next);
        router.refresh();
        return;
      }
      // No session means Supabase "Confirm email" is still on (the
      // rollout flip has not happened yet): fall back to the old
      // check-your-inbox screen.
      setBusy(false);
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div className="mt-6">
        <p className="font-semibold">Check your email</p>
        <p className="mt-2 leading-relaxed text-ink-2">
          We sent a confirmation link to <strong>{email}</strong>. Click it, then sign in. Please
          check your spam folder if you cannot find it.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <GoogleSignInButton mode={mode} next={next} onError={setError} />
      <div className="my-6 flex items-center gap-3 text-sm text-ink-3" aria-hidden>
        <span className="h-px flex-1 bg-line" /> or with email{" "}
        <span className="h-px flex-1 bg-line" />
      </div>
      <form onSubmit={submit} className="space-y-5">
        {mode === "sign-up" && (
          <div>
            <label htmlFor="display-name" className="label">
              Your name (optional)
            </label>
            <input
              id="display-name"
              type="text"
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="field"
              placeholder="e.g. Adaeze O."
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className="label">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field"
            placeholder="At least 6 characters"
          />
        </div>
        {error && (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        {needsConfirm && (
          <div className="border border-line bg-paper-2 p-4 text-sm leading-relaxed text-ink-2" role="status">
            <p>
              Your account is waiting for its email to be confirmed. Please click the link we sent
              to <strong className="text-ink">{email}</strong> — check your spam folder too — then
              sign in again.
            </p>
            {resent ? (
              <p className="mt-2 font-medium text-ink">Sent. Please check your inbox.</p>
            ) : (
              <button
                type="button"
                className="btn btn-ghost mt-3 !py-2 text-sm"
                onClick={async () => {
                  const client = getSupabaseBrowser();
                  if (!client) return;
                  await client.auth.resend({
                    type: "signup",
                    email,
                    options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
                  });
                  setResent(true);
                }}
              >
                Resend confirmation email
              </button>
            )}
          </div>
        )}
        <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center">
          {busy ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Create account"}
        </button>
      </form>
    </div>
  );
}
