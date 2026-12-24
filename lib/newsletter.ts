import { createHmac, timingSafeEqual } from "node:crypto";

import { getSupabaseAdmin } from "./supabase/admin";
import { SITE_URL, welcomeEmail } from "./newsletter-templates";

/**
 * Server-only newsletter plumbing.
 *
 * Audit finding (24 Dec 2026): there were TWO disconnected opt-ins.
 *  1. The public form posted straight to Brevo (or a webhook) and kept no
 *     record on the site.
 *  2. The account preference (preferences.newsletter — the "10 opt-ins" in
 *     /admin) was never synced anywhere, so those readers could not be
 *     emailed at all.
 *
 * This module unifies them: every opt-in lands in the
 * newsletter_subscribers consent ledger (Supabase), then syncs to Brevo,
 * which owns campaign sending and per-recipient unsubscribe handling.
 * Resend stays transactional (auth + contact form), not marketing.
 *
 * Nothing here sends a campaign. Campaign creation/sending is an explicit
 * admin action in app/admin/newsletter — Voclain approves every send.
 */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type NewsletterConfig = {
  brevoConfigured: boolean;
  senderEmail: string;
  senderName: string;
  ledgerConfigured: boolean;
};

export function newsletterConfig(): NewsletterConfig {
  return {
    brevoConfigured: Boolean(process.env.BREVO_API_KEY && process.env.BREVO_LIST_ID),
    senderEmail: process.env.NEWSLETTER_FROM_EMAIL || "hello@everydaynaira.com",
    senderName: process.env.NEWSLETTER_FROM_NAME || "EverydayNaira",
    ledgerConfigured: Boolean(getSupabaseAdmin()),
  };
}

async function brevo(path: string, init: RequestInit): Promise<Response> {
  return fetch(`https://api.brevo.com/v3${path}`, {
    ...init,
    headers: {
      "api-key": process.env.BREVO_API_KEY ?? "",
      "Content-Type": "application/json",
      accept: "application/json",
      ...(init.headers ?? {}),
    },
  });
}

export async function brevoSyncContact(
  email: string,
  source: string,
): Promise<{ ok: boolean; error?: string }> {
  if (!newsletterConfig().brevoConfigured) return { ok: false, error: "Brevo not configured" };
  const res = await brevo("/contacts", {
    method: "POST",
    body: JSON.stringify({
      email,
      listIds: [Number(process.env.BREVO_LIST_ID)],
      updateEnabled: true,
      emailBlacklisted: false,
      attributes: { SOURCE: source.slice(0, 60) },
    }),
  });
  if (res.ok || res.status === 204) return { ok: true };
  return { ok: false, error: `Brevo contact sync ${res.status}` };
}

export async function brevoUnsubscribeContact(
  email: string,
): Promise<{ ok: boolean; error?: string }> {
  if (!newsletterConfig().brevoConfigured) return { ok: false, error: "Brevo not configured" };
  const res = await brevo(`/contacts/${encodeURIComponent(email)}`, {
    method: "PUT",
    body: JSON.stringify({
      emailBlacklisted: true,
      unlinkListIds: [Number(process.env.BREVO_LIST_ID)],
    }),
  });
  if (res.ok || res.status === 204 || res.status === 404) return { ok: true };
  return { ok: false, error: `Brevo unsubscribe ${res.status}` };
}

/** Signed one-click unsubscribe link for transactional (welcome) email. */
export function unsubscribeUrl(email: string): string {
  const secret = process.env.NEWSLETTER_UNSUBSCRIBE_SECRET;
  if (!secret) return `${SITE_URL}/dashboard/`;
  const sig = createHmac("sha256", secret).update(email.toLowerCase()).digest("hex");
  return `${SITE_URL}/api/newsletter/unsubscribe/?e=${encodeURIComponent(email.toLowerCase())}&s=${sig}`;
}

export function verifyUnsubscribe(email: string, sig: string): boolean {
  const secret = process.env.NEWSLETTER_UNSUBSCRIBE_SECRET;
  if (!secret || !email || !sig) return false;
  const expected = createHmac("sha256", secret).update(email.toLowerCase()).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

type LedgerRow = {
  email: string;
  status: string;
  welcome_sent_at: string | null;
};

/**
 * Record consent in the ledger, sync to Brevo, and send the welcome email
 * exactly once. Safe to call repeatedly (form resubmit, preference toggle).
 * Returns what actually happened so callers never claim a fake success.
 */
export async function subscribeNewsletter(opts: {
  email: string;
  source: string;
  userId?: string | null;
  sendWelcome?: boolean;
}): Promise<{ ok: boolean; synced: boolean; welcomeSent: boolean; error?: string }> {
  const email = opts.email.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { ok: false, synced: false, welcomeSent: false, error: "Invalid email" };

  const admin = getSupabaseAdmin();
  let existing: LedgerRow | null = null;

  if (admin) {
    const { data } = await admin
      .from("newsletter_subscribers")
      .select("email, status, welcome_sent_at")
      .eq("email", email)
      .maybeSingle();
    existing = (data as LedgerRow | null) ?? null;

    const { error } = await admin.from("newsletter_subscribers").upsert(
      {
        email,
        user_id: opts.userId ?? null,
        status: "subscribed",
        source: opts.source.slice(0, 60),
        consent_at: new Date().toISOString(),
        unsubscribed_at: null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    );
    if (error) {
      console.error("Newsletter ledger upsert failed", error.message);
      return { ok: false, synced: false, welcomeSent: false, error: "Could not record subscription" };
    }
  }

  const sync = await brevoSyncContact(email, opts.source);
  if (admin) {
    await admin
      .from("newsletter_subscribers")
      .update({
        brevo_synced_at: sync.ok ? new Date().toISOString() : null,
        sync_error: sync.ok ? null : sync.error ?? "sync failed",
      })
      .eq("email", email);
  }

  let welcomeSent = false;
  const wantWelcome = opts.sendWelcome !== false && !existing?.welcome_sent_at;
  if (wantWelcome && newsletterConfig().brevoConfigured) {
    const mail = welcomeEmail(unsubscribeUrl(email));
    const cfg = newsletterConfig();
    const res = await brevo("/smtp/email", {
      method: "POST",
      body: JSON.stringify({
        sender: { email: cfg.senderEmail, name: cfg.senderName },
        to: [{ email }],
        subject: mail.subject,
        htmlContent: mail.html,
        textContent: mail.text,
        headers: { "List-Unsubscribe": `<${unsubscribeUrl(email)}>` },
      }),
    });
    welcomeSent = res.ok;
    if (welcomeSent && admin) {
      await admin
        .from("newsletter_subscribers")
        .update({ welcome_sent_at: new Date().toISOString() })
        .eq("email", email);
    } else if (!res.ok) {
      console.error("Newsletter welcome failed", res.status);
    }
  }

  // ok = consent is durably recorded somewhere we control (ledger) or Brevo.
  return { ok: Boolean(admin) || sync.ok, synced: sync.ok, welcomeSent };
}

export async function unsubscribeNewsletter(emailRaw: string): Promise<{ ok: boolean }> {
  const email = emailRaw.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { ok: false };
  const admin = getSupabaseAdmin();
  if (admin) {
    await admin
      .from("newsletter_subscribers")
      .update({
        status: "unsubscribed",
        unsubscribed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("email", email);
    // Keep the account preference honest too, if this email has an account.
    const { data } = await admin
      .from("newsletter_subscribers")
      .select("user_id")
      .eq("email", email)
      .maybeSingle();
    const userId = (data as { user_id: string | null } | null)?.user_id;
    if (userId) {
      await admin.from("preferences").update({ newsletter: false }).eq("user_id", userId);
    }
  }
  await brevoUnsubscribeContact(email);
  return { ok: true };
}

/** Create a Brevo campaign DRAFT. Never sends. */
export async function brevoCreateCampaignDraft(opts: {
  name: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; campaignId?: number; error?: string }> {
  if (!newsletterConfig().brevoConfigured) return { ok: false, error: "Brevo not configured (BREVO_API_KEY + BREVO_LIST_ID)" };
  const cfg = newsletterConfig();
  const res = await brevo("/emailCampaigns", {
    method: "POST",
    body: JSON.stringify({
      name: opts.name.slice(0, 120),
      subject: opts.subject.slice(0, 150),
      sender: { email: cfg.senderEmail, name: cfg.senderName },
      type: "classic",
      htmlContent: opts.html,
      recipients: { listIds: [Number(process.env.BREVO_LIST_ID)] },
      replyTo: cfg.senderEmail,
    }),
  });
  if (!res.ok) return { ok: false, error: `Brevo campaign create ${res.status}` };
  const data = (await res.json().catch(() => ({}))) as { id?: number };
  return { ok: true, campaignId: data.id };
}

export async function brevoSendCampaignTest(
  campaignId: number,
  email: string,
): Promise<{ ok: boolean; error?: string }> {
  const res = await brevo(`/emailCampaigns/${campaignId}/sendTest`, {
    method: "POST",
    body: JSON.stringify({ emailTo: [email] }),
  });
  return res.ok || res.status === 204
    ? { ok: true }
    : { ok: false, error: `Brevo test send ${res.status}` };
}

/** Send now. Callers MUST have explicit admin approval before calling this. */
export async function brevoSendCampaignNow(
  campaignId: number,
): Promise<{ ok: boolean; error?: string }> {
  const res = await brevo(`/emailCampaigns/${campaignId}/sendNow`, { method: "POST" });
  return res.ok || res.status === 204
    ? { ok: true }
    : { ok: false, error: `Brevo send ${res.status}` };
}
