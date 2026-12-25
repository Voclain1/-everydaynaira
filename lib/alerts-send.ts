import { getSupabaseAdmin } from "./supabase/admin";
import { newsletterConfig, unsubscribeUrl } from "./newsletter";
import { SITE_URL } from "./newsletter-templates";
import type { Reminder } from "./alerts";

/**
 * Sending deadline reminders. Approval rules (docs/ALERTS.md):
 * - Only an admin action calls this, after preview + test + typing SEND.
 * - Email goes only to people who asked for opportunity alerts
 *   (newsletter ledger, source "opportunities-alerts", still subscribed).
 * - Push goes to everyone who turned on notifications.
 * - Every send is written to alert_sends first; the same reminder can
 *   never be sent twice on the same channel. If that table is missing,
 *   nothing sends.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function reminderEmail(r: Reminder, email: string): { subject: string; html: string; text: string } {
  const o = r.opportunity;
  const link = `${SITE_URL}${o.href}?utm_source=alerts&utm_medium=email`;
  const unsub = unsubscribeUrl(email);
  return {
    subject: r.emailSubject,
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#f4f1e8;font-family:Georgia,serif;color:#1a2329"><div style="max-width:600px;margin:0 auto;padding:28px;background:#fffdf7"><p style="font-family:Arial,sans-serif;font-weight:bold;letter-spacing:.04em">EVERYDAYNAIRA</p><h1 style="font-size:28px;line-height:1.2">${esc(r.emailSubject)}</h1><p style="font-size:17px;line-height:1.55">${esc(r.emailIntro)}</p><p style="font-size:17px;line-height:1.55"><strong>${esc(o.amount)}</strong> · ${esc(o.deadlineLabel)}<br>${esc(o.summary)}</p><p style="font-size:16px;line-height:1.55"><strong>Stay safe:</strong> ${esc(o.scamCheck)}</p><p><a href="${link}" style="font-family:Arial,sans-serif;font-weight:bold;color:#123524">See the full details →</a></p><p style="font-size:14px;color:#5a665e">You asked for these reminders. <a href="${unsub}">Stop them anytime</a>.</p></div></body></html>`,
    text: `${r.emailSubject}\n\n${r.emailIntro}\n\n${o.amount} · ${o.deadlineLabel}\n${o.summary}\n\nStay safe: ${o.scamCheck}\n\nFull details: ${link}\n\nStop these reminders: ${unsub}`,
  };
}

async function claimSend(key: string, channel: "email" | "push", by: string): Promise<{ ok: boolean; error?: string }> {
  const admin = getSupabaseAdmin();
  if (!admin) return { ok: false, error: "Server storage is not set up, so nothing was sent." };
  const { error } = await admin.from("alert_sends").insert({ reminder_key: key, channel, sent_by: by });
  if (error) {
    if (error.message.toLowerCase().includes("duplicate") || error.code === "23505")
      return { ok: false, error: "This reminder was already sent on this channel. Nothing was sent again." };
    return { ok: false, error: `Send record could not be saved (${error.message}). Run supabase/migrations/20261226090000_alert_sends.sql first. Nothing was sent.` };
  }
  return { ok: true };
}
async function finishSend(key: string, channel: "email" | "push", detail: string) {
  const admin = getSupabaseAdmin();
  if (admin) await admin.from("alert_sends").update({ detail }).eq("reminder_key", key).eq("channel", channel);
}

export async function sendReminderEmail(r: Reminder, by: string, testOnlyTo?: string): Promise<{ ok: boolean; message: string }> {
  const cfg = newsletterConfig();
  if (!cfg.brevoConfigured) return { ok: false, message: "Email sending is not set up yet. Nothing was sent." };
  let recipients: string[];
  if (testOnlyTo) recipients = [testOnlyTo];
  else {
    const claim = await claimSend(r.key, "email", by);
    if (!claim.ok) return { ok: false, message: claim.error! };
    const admin = getSupabaseAdmin()!;
    const { data, error } = await admin.from("newsletter_subscribers").select("email")
      .eq("status", "subscribed").eq("source", "opportunities-alerts");
    if (error) return { ok: false, message: `Could not read the alert list: ${error.message}` };
    recipients = (data ?? []).map((x) => x.email as string);
    if (recipients.length === 0) { await finishSend(r.key, "email", "0 recipients"); return { ok: true, message: "No one has asked for email alerts yet, so no email went out." }; }
  }
  let sent = 0; const failed: string[] = [];
  for (const email of recipients) {
    const mail = reminderEmail(r, email);
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY ?? "", "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { email: cfg.senderEmail, name: cfg.senderName }, to: [{ email }],
        subject: testOnlyTo ? `[Test] ${mail.subject}` : mail.subject, htmlContent: mail.html, textContent: mail.text,
        headers: { "List-Unsubscribe": `<${unsubscribeUrl(email)}>` } }),
    });
    if (res.ok) sent += 1; else failed.push(email);
  }
  if (!testOnlyTo) await finishSend(r.key, "email", `sent ${sent}, failed ${failed.length}`);
  return { ok: failed.length === 0, message: testOnlyTo ? `Test email sent to ${testOnlyTo}.` : `Email sent to ${sent} ${sent === 1 ? "person" : "people"}${failed.length ? `, ${failed.length} failed` : ""}.` };
}

export async function sendReminderPush(r: Reminder, by: string): Promise<{ ok: boolean; message: string }> {
  const secret = process.env.PUSH_ADMIN_SECRET;
  if (!secret) return { ok: false, message: "Notification sending is not set up yet. Nothing was sent." };
  const claim = await claimSend(r.key, "push", by);
  if (!claim.ok) return { ok: false, message: claim.error! };
  const res = await fetch(`${SITE_URL}/api/push/notify/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-push-secret": secret },
    body: JSON.stringify({ title: r.pushTitle, body: r.pushBody, url: r.opportunity.href }),
  });
  const data = (await res.json().catch(() => ({}))) as { sent?: number; failed?: number };
  await finishSend(r.key, "push", `sent ${data.sent ?? 0}, failed ${data.failed ?? 0}, status ${res.status}`);
  if (!res.ok) return { ok: false, message: "Notification send failed. Check the site settings and try the next reminder." };
  return { ok: true, message: `Notification sent to ${data.sent ?? 0} ${data.sent === 1 ? "device" : "devices"}.` };
}
