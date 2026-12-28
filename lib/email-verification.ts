import { createHash, randomBytes } from "node:crypto";
import type { User } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "./supabase/admin";
import { SITE_URL } from "./newsletter-templates";

/**
 * Soft email verification (28 Dec 2026).
 *
 * Readers can sign up and sign in straight away. Proving the email
 * address is theirs still matters — it protects password recovery and
 * account email — so unverified email/password readers keep seeing a
 * friendly note on their dashboard until they click the link we mail
 * them. Nothing is blocked in the meantime.
 *
 * Why our own state instead of Supabase's email_confirmed_at: with
 * Supabase "Confirm email" switched off (needed for instant sign-in),
 * Supabase marks every new address confirmed in auth.users whether or
 * not anyone opened the inbox. profiles.email_verified_at is the
 * honest record; only the token flow below (or the one-time backfill
 * for readers who confirmed under the old blocking flow, and Google
 * sign-in) sets it.
 *
 * Tokens: 32 random bytes, only the SHA-256 hash is stored, 48-hour
 * expiry, single use, a fresh send cancels older unused links. The
 * plain token exists only in the email link — never in logs, never
 * returned to the browser that asked for the send.
 */

const TOKEN_TTL_MS = 48 * 60 * 60 * 1000;
const MIN_RESEND_GAP_MS = 60 * 1000;
const MAX_SENDS_PER_HOUR = 5;

export function isGoogleUser(user: User): boolean {
  const providers = user.app_metadata?.providers;
  if (Array.isArray(providers) && providers.includes("google")) return true;
  if (user.app_metadata?.provider === "google") return true;
  return (user.identities ?? []).some((identity) => identity.provider === "google");
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

async function sendVerificationMail(email: string, link: string): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.error("Email verification: RESEND_API_KEY not set");
    return false;
  }
  const from = process.env.AUTH_FROM_EMAIL || "EverydayNaira <noreply@everydaynaira.com>";
  const html = `<p>Welcome to EverydayNaira.</p>
<p>Please confirm that <strong>${esc(email)}</strong> is your email address. It keeps your account safe and makes sure password-reset and account emails reach you.</p>
<p><a href="${esc(link)}">Confirm my email address</a></p>
<p>The link works for 48 hours. You can keep using your account in the meantime — nothing is locked while you wait.</p>
<p>If you did not create an EverydayNaira account, you can ignore this email.</p>`;
  const text = `Welcome to EverydayNaira.\n\nPlease confirm that ${email} is your email address:\n${link}\n\nThe link works for 48 hours. You can keep using your account in the meantime.\n\nIf you did not create an EverydayNaira account, you can ignore this email.`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Confirm your EverydayNaira email address",
      html,
      text,
    }),
  });
  if (!res.ok) {
    // Status only — never log the link or token.
    console.error("Email verification send failed", res.status);
    return false;
  }
  return true;
}

export type SendResult =
  | { status: "sent" }
  | { status: "already-verified" }
  | { status: "too-soon" }
  | { status: "unavailable" };

/**
 * Send (or resend) the confirmation link for the signed-in reader.
 * Rate-limited per account: at most one send a minute, five an hour.
 */
export async function sendEmailVerification(user: User): Promise<SendResult> {
  if (!user.email) return { status: "unavailable" };
  if (isGoogleUser(user)) return { status: "already-verified" };
  const admin = getSupabaseAdmin();
  if (!admin) return { status: "unavailable" };

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("email_verified_at, email_verification_sent_at")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Email verification: profile read failed", profileError.code);
    return { status: "unavailable" };
  }
  if (profile?.email_verified_at) return { status: "already-verified" };

  const now = Date.now();
  const lastSent = profile?.email_verification_sent_at
    ? Date.parse(profile.email_verification_sent_at)
    : 0;
  if (lastSent && now - lastSent < MIN_RESEND_GAP_MS) return { status: "too-soon" };

  const hourAgo = new Date(now - 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await admin
    .from("email_verification_tokens")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("created_at", hourAgo);
  if (countError) {
    console.error("Email verification: rate-limit read failed", countError.code);
    return { status: "unavailable" };
  }
  if ((count ?? 0) >= MAX_SENDS_PER_HOUR) return { status: "too-soon" };

  const token = randomBytes(32).toString("base64url");
  // A fresh link cancels any older unused one.
  await admin
    .from("email_verification_tokens")
    .update({ used_at: new Date(now).toISOString() })
    .eq("user_id", user.id)
    .is("used_at", null);
  const { error: insertError } = await admin.from("email_verification_tokens").insert({
    user_id: user.id,
    email: user.email.toLowerCase(),
    token_hash: hashToken(token),
    expires_at: new Date(now + TOKEN_TTL_MS).toISOString(),
  });
  if (insertError) {
    console.error("Email verification: token write failed", insertError.code);
    return { status: "unavailable" };
  }
  await admin
    .from("profiles")
    .update({ email_verification_sent_at: new Date(now).toISOString() })
    .eq("id", user.id);

  const link = `${SITE_URL}/verify-email/?token=${encodeURIComponent(token)}`;
  const sent = await sendVerificationMail(user.email, link);
  return sent ? { status: "sent" } : { status: "unavailable" };
}

/**
 * Redeem a confirmation link. Single use: the token row is claimed
 * with a conditional update, so a double-click or a replayed link
 * cannot verify twice. The address on the token must still be the
 * account's address.
 */
export async function redeemEmailVerification(
  token: string,
): Promise<{ ok: boolean }> {
  if (!token || token.length > 200) return { ok: false };
  const admin = getSupabaseAdmin();
  if (!admin) return { ok: false };

  const { data: row, error } = await admin
    .from("email_verification_tokens")
    .select("id, user_id, email, expires_at, used_at")
    .eq("token_hash", hashToken(token))
    .maybeSingle();
  if (error || !row || row.used_at) return { ok: false };
  if (Date.parse(row.expires_at) < Date.now()) return { ok: false };

  const { data: authUser, error: authError } = await admin.auth.admin.getUserById(row.user_id);
  if (authError || !authUser.user?.email) return { ok: false };
  if (authUser.user.email.toLowerCase() !== row.email.toLowerCase()) return { ok: false };

  const nowIso = new Date().toISOString();
  const { data: claimed, error: claimError } = await admin
    .from("email_verification_tokens")
    .update({ used_at: nowIso })
    .eq("id", row.id)
    .is("used_at", null)
    .gt("expires_at", nowIso)
    .select("id");
  if (claimError || !claimed || claimed.length === 0) return { ok: false };

  const { error: profileError } = await admin
    .from("profiles")
    .update({ email_verified_at: nowIso })
    .eq("id", row.user_id);
  if (profileError) {
    console.error("Email verification: profile update failed", profileError.code);
    return { ok: false };
  }
  return { ok: true };
}
