"use server";

import { revalidatePath } from "next/cache";

import { getAllPosts } from "@/lib/content";
import {
  brevoCreateCampaignDraft,
  brevoSendCampaignNow,
  brevoSendCampaignTest,
  subscribeNewsletter,
} from "@/lib/newsletter";
import {
  newArticleEmail,
  weeklyDigestEmail,
  type NewsletterPost,
} from "@/lib/newsletter-templates";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";

/**
 * Newsletter admin actions. Every action re-verifies profiles.is_admin
 * with the signed-in user's own session before touching service-role or
 * Brevo. Sending requires the explicit confirmation string from the UI —
 * there is no scheduled or automatic campaign send anywhere in the site.
 */

export type NewsletterActionResult = {
  ok: boolean;
  message: string;
  campaignId?: number;
  logId?: string;
};

async function requireAdmin(): Promise<{ email: string } | { error: string }> {
  const { supabase, user } = await getCurrentUser();
  if (!user || !supabase) return { error: "You are not signed in." };
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (error) return { error: `Could not verify admin access: ${error.message}` };
  if (!profile?.is_admin) return { error: "Admin access required." };
  return { email: user.email ?? "" };
}

function toLite(slug: string): NewsletterPost | null {
  const p = getAllPosts().find((post) => post.slug === slug);
  if (!p) return null;
  return { slug: p.slug, title: p.title, description: p.description, category: p.category, date: p.date };
}

function buildCampaign(kind: "weekly" | "article", slugs: string[], intro: string) {
  const posts = slugs.map(toLite).filter((p): p is NewsletterPost => Boolean(p));
  if (posts.length === 0) return null;
  const dateLabel = new Date().toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
  return kind === "weekly"
    ? weeklyDigestEmail(posts, { intro, dateLabel })
    : newArticleEmail(posts[0], { intro });
}

/**
 * Push every consenting reader to Brevo: ledger subscribers plus account
 * preferences.newsletter opt-ins (the original 10) that may predate the
 * ledger. Idempotent; safe to run before every send.
 */
export async function syncNewsletterAudience(): Promise<NewsletterActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, message: auth.error };

  const admin = getSupabaseAdmin();
  if (!admin) return { ok: false, message: "SUPABASE_SECRET_KEY is not set on the server." };

  const emails = new Map<string, { source: string; userId: string | null }>();

  const { data: ledger, error: ledgerError } = await admin
    .from("newsletter_subscribers")
    .select("email, user_id, source")
    .eq("status", "subscribed");
  if (ledgerError) {
    return {
      ok: false,
      message: `Ledger read failed: ${ledgerError.message}. Run supabase/migrations/20261224110000_newsletter_ledger.sql first.`,
    };
  }
  for (const row of ledger ?? []) {
    emails.set(row.email, { source: row.source, userId: row.user_id });
  }

  const { data: prefs } = await admin
    .from("preferences")
    .select("user_id")
    .eq("newsletter", true);
  const prefIds = new Set((prefs ?? []).map((p) => p.user_id));
  if (prefIds.size > 0) {
    const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 500 });
    for (const u of data?.users ?? []) {
      if (u.email && prefIds.has(u.id) && !emails.has(u.email.toLowerCase())) {
        emails.set(u.email.toLowerCase(), { source: "account-preference", userId: u.id });
      }
    }
  }

  let synced = 0;
  const failures: string[] = [];
  for (const [email, meta] of emails) {
    const r = await subscribeNewsletter({
      email,
      source: meta.source,
      userId: meta.userId,
      sendWelcome: false,
    });
    if (r.synced) synced += 1;
    else failures.push(email);
  }

  revalidatePath("/admin/newsletter/");
  return {
    ok: failures.length === 0,
    message:
      failures.length === 0
        ? `Synced ${synced} subscriber${synced === 1 ? "" : "s"} to Brevo.`
        : `Synced ${synced}; ${failures.length} failed (Brevo configured?). Failed addresses stay in the ledger for the next sync.`,
  };
}

export async function createNewsletterDraft(input: {
  kind: "weekly" | "article";
  slugs: string[];
  intro: string;
}): Promise<NewsletterActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, message: auth.error };

  const mail = buildCampaign(input.kind, input.slugs.slice(0, 5), input.intro.slice(0, 600));
  if (!mail) return { ok: false, message: "Pick at least one published guide." };

  const draft = await brevoCreateCampaignDraft({
    name: `EverydayNaira ${input.kind} — ${new Date().toISOString().slice(0, 10)}`,
    subject: mail.subject,
    html: mail.html,
  });
  if (!draft.ok || !draft.campaignId) {
    return { ok: false, message: draft.error ?? "Brevo draft creation failed." };
  }

  let logId: string | undefined;
  const admin = getSupabaseAdmin();
  if (admin) {
    const { data } = await admin
      .from("newsletter_campaigns")
      .insert({
        kind: input.kind,
        subject: mail.subject,
        post_slugs: input.slugs.slice(0, 5),
        brevo_campaign_id: draft.campaignId,
        status: "draft",
        created_by: auth.email,
      })
      .select("id")
      .single();
    logId = (data as { id: string } | null)?.id;
  }

  revalidatePath("/admin/newsletter/");
  return {
    ok: true,
    message: `Brevo draft created (campaign ${draft.campaignId}). Send yourself a test before approving the real send.`,
    campaignId: draft.campaignId,
    logId,
  };
}

export async function sendNewsletterTest(campaignId: number): Promise<NewsletterActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, message: auth.error };
  if (!auth.email) return { ok: false, message: "Admin account has no email for the test." };

  const r = await brevoSendCampaignTest(campaignId, auth.email);
  if (!r.ok) return { ok: false, message: r.error ?? "Test send failed." };

  const admin = getSupabaseAdmin();
  if (admin) {
    await admin
      .from("newsletter_campaigns")
      .update({ status: "test_sent" })
      .eq("brevo_campaign_id", campaignId)
      .eq("status", "draft");
  }
  return { ok: true, message: `Test sent to ${auth.email}. Check inbox, links and unsubscribe footer.` };
}

export async function approveNewsletterSend(input: {
  campaignId: number;
  confirmation: string;
}): Promise<NewsletterActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, message: auth.error };
  if (input.confirmation !== "SEND") {
    return { ok: false, message: "Type SEND to approve. Nothing was sent." };
  }

  const admin = getSupabaseAdmin();
  if (admin) {
    const { data } = await admin
      .from("newsletter_campaigns")
      .select("status")
      .eq("brevo_campaign_id", input.campaignId)
      .maybeSingle();
    if ((data as { status: string } | null)?.status === "sent") {
      return { ok: false, message: "This campaign was already sent. Refusing to send twice." };
    }
  }

  const r = await brevoSendCampaignNow(input.campaignId);
  if (!r.ok) return { ok: false, message: r.error ?? "Send failed." };

  if (admin) {
    await admin
      .from("newsletter_campaigns")
      .update({ status: "sent", sent_at: new Date().toISOString() })
      .eq("brevo_campaign_id", input.campaignId);
  }
  revalidatePath("/admin/newsletter/");
  return { ok: true, message: "Campaign sent via Brevo. Stats will appear in Brevo." };
}
