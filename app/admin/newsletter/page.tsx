import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { NewsletterAdmin } from "@/components/NewsletterAdmin";
import { getAllPosts } from "@/lib/content";
import { newsletterConfig } from "@/lib/newsletter";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Newsletter admin",
  robots: { index: false, follow: false },
};

/**
 * Owner-only newsletter desk. Shows the real audience picture (account
 * opt-ins vs consent ledger vs Brevo sync state) and the approval-gated
 * send workflow. Config is shown as yes/no only — never secret values.
 */
export default async function NewsletterAdminPage() {
  if (!isSupabaseConfigured()) notFound();

  const { supabase, user } = await getCurrentUser();
  if (!user || !supabase) redirect("/sign-in/?next=/admin/newsletter/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.is_admin) notFound();

  const cfg = newsletterConfig();
  const admin = getSupabaseAdmin();
  const errors: string[] = [];

  const count = async (
    label: string,
    q: PromiseLike<{ count: number | null; error: { message: string } | null }>,
  ) => {
    const r = await q;
    if (r.error) {
      errors.push(`${label}: ${r.error.message}`);
      return null;
    }
    return r.count ?? 0;
  };

  let accountOptIns: number | null = null;
  let ledgerSubscribed: number | null = null;
  let ledgerSynced: number | null = null;
  let ledgerUnsubscribed: number | null = null;
  let campaigns: { subject: string; status: string; created_at: string; sent_at: string | null }[] = [];

  if (admin) {
    const head = (table: string) => admin.from(table).select("*", { count: "exact", head: true });
    [accountOptIns, ledgerSubscribed, ledgerSynced, ledgerUnsubscribed] = await Promise.all([
      count("preferences", head("preferences").eq("newsletter", true)),
      count("newsletter_subscribers", head("newsletter_subscribers").eq("status", "subscribed")),
      count(
        "newsletter_subscribers (synced)",
        head("newsletter_subscribers").eq("status", "subscribed").not("brevo_synced_at", "is", null),
      ),
      count("newsletter_subscribers (unsubscribed)", head("newsletter_subscribers").eq("status", "unsubscribed")),
    ]);
    const { data, error } = await admin
      .from("newsletter_campaigns")
      .select("subject, status, created_at, sent_at")
      .order("created_at", { ascending: false })
      .limit(10);
    if (error) errors.push(`newsletter_campaigns: ${error.message}`);
    campaigns = (data ?? []) as typeof campaigns;
  }

  const fmt = (n: number | null) => (n === null ? "—" : n.toLocaleString("en-NG"));
  const posts = getAllPosts()
    .slice(0, 30)
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      description: p.description,
      category: p.category,
      date: p.date,
    }));

  return (
    <div className="wrap py-12 md:py-16">
      <header className="border-b border-line pb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-ink-3">
          <Link prefetch={false} href="/admin/" className="hover:underline">
            Site dashboard
          </Link>{" "}
          · Newsletter
        </p>
        <h1 className="display mt-2 text-[clamp(2.2rem,5vw,3.4rem)]">Newsletter desk</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-2">
          One useful email a week. Preview first, test to yourself, then approve the send.
          Nothing goes out automatically.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Account opt-ins", fmt(accountOptIns), "preferences.newsletter"],
            ["Consent ledger", fmt(ledgerSubscribed), "subscribed, all sources"],
            ["Synced to Brevo", fmt(ledgerSynced), "ready to receive campaigns"],
            ["Unsubscribed", fmt(ledgerUnsubscribed), "suppressed everywhere"],
          ].map(([label, value, hint]) => (
            <div key={label} className="border border-line bg-card p-5">
              <p className="display text-[2rem]">{value}</p>
              <p className="mt-1 text-sm font-medium">{label}</p>
              <p className="mt-0.5 text-sm text-ink-3">{hint}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 border border-line bg-card p-4 text-sm">
          <p className="font-semibold">Setup check</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-2">
            <li>Brevo API key + list: {cfg.brevoConfigured ? "configured" : "NOT configured — set BREVO_API_KEY and BREVO_LIST_ID in Vercel"}</li>
            <li>Sender: {cfg.senderName} &lt;{cfg.senderEmail}&gt; (must be a verified Brevo sender)</li>
            <li>Consent ledger (Supabase secret): {cfg.ledgerConfigured ? "configured" : "NOT configured"}</li>
            <li>
              One-click unsubscribe secret:{" "}
              {process.env.NEWSLETTER_UNSUBSCRIBE_SECRET
                ? "configured"
                : "not set — welcome emails link to the dashboard instead; Brevo campaign unsubscribe still works"}
            </li>
          </ul>
          {errors.length > 0 && (
            <>
              <p className="mt-3 font-semibold">Some counts could not be loaded — they are not zero.</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-ink-2">
                {errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              <p className="mt-2 text-ink-2">
                If this says the table does not exist or permission denied, run
                supabase/migrations/20261224110000_newsletter_ledger.sql in the Supabase SQL
                editor, then reload.
              </p>
            </>
          )}
        </div>
      </header>

      <section className="mt-12" aria-labelledby="compose-h">
        <h2 id="compose-h" className="display text-[1.7rem]">
          Compose
        </h2>
        <div className="mt-6">
          <NewsletterAdmin posts={posts} />
        </div>
      </section>

      <section className="mt-14" aria-labelledby="history-h">
        <h2 id="history-h" className="display text-[1.7rem]">
          Campaign history
        </h2>
        {campaigns.length === 0 ? (
          <p className="mt-3 text-ink-2">No campaigns yet. The first weekly digest starts above.</p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border border-line bg-card text-left text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className="p-3 font-semibold">Subject</th>
                  <th className="p-3 font-semibold">Status</th>
                  <th className="p-3 font-semibold">Created</th>
                  <th className="p-3 font-semibold">Sent</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c, i) => (
                  <tr key={`${c.created_at}-${i}`} className="border-b border-line last:border-0">
                    <td className="p-3 font-medium">{c.subject}</td>
                    <td className="p-3">{c.status}</td>
                    <td className="p-3 text-ink-2">{c.created_at.slice(0, 10)}</td>
                    <td className="p-3 text-ink-2">{c.sent_at ? c.sent_at.slice(0, 10) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
