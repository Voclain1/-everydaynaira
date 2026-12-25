import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { dueReminders, upcomingReminders } from "@/lib/alerts";
import { getCurrentUser } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AlertSendControls } from "@/components/AlertSendControls";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Deadline reminders", robots: { index: false, follow: false } };

export default async function AlertsPage() {
  if (!isSupabaseConfigured()) notFound();
  const { supabase, user } = await getCurrentUser();
  if (!user || !supabase) redirect("/sign-in/?next=/admin/alerts/");
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  if (!profile?.is_admin) notFound();

  const due = dueReminders();
  const upcoming = upcomingReminders();
  const admin = getSupabaseAdmin();
  let sentKeys = new Set<string>(); let logError = ""; let emailCount: number | null = null; let pushCount: number | null = null;
  if (admin) {
    const { data, error } = await admin.from("alert_sends").select("reminder_key, channel");
    if (error) logError = error.message;
    else sentKeys = new Set((data ?? []).map((x) => `${x.reminder_key}:${x.channel}`));
    const e = await admin.from("newsletter_subscribers").select("*", { count: "exact", head: true })
      .eq("status", "subscribed").eq("source", "opportunities-alerts");
    emailCount = e.error ? null : e.count ?? 0;
    const p = await admin.from("push_subscriptions").select("*", { count: "exact", head: true });
    pushCount = p.error ? null : p.count ?? 0;
  }
  const fmt = (n: number | null) => (n === null ? "not known yet" : String(n));

  return (
    <div className="wrap py-12 md:py-16">
      <header className="border-b border-line pb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-ink-3">EverydayNaira admin</p>
        <h1 className="display mt-2 text-[clamp(2.2rem,5vw,3.4rem)]">Deadline reminders</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-2">
          Nothing sends by itself. Read the exact words, send yourself a test,
          then type SEND only when you are happy. Email goes to {fmt(emailCount)} people
          who asked for these reminders. Notifications go to {fmt(pushCount)} devices
          that turned them on. The same reminder can never go out twice.
        </p>
        {logError && (
          <p role="alert" className="mt-5 border border-line bg-card p-4 text-sm">
            Sending is blocked until the send record is ready ({logError}).
            Run supabase/migrations/20261226090000_alert_sends.sql in the Supabase SQL editor, then reload.
          </p>
        )}
      </header>
      <section className="mt-10">
        <h2 className="display text-[1.7rem]">Due today ({due.length})</h2>
        {due.length === 0 && <p className="mt-3 text-ink-2">No reminder is due today. The next ones are below — you can still preview and test them.</p>}
      </section>
      <section className="mt-10 space-y-5">
        <h2 className="display text-[1.7rem]">Coming up</h2>
        {upcoming.map((r) => (
          <article key={r.key} className="border border-line bg-card p-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-ink-3">{r.whenLabel} · {r.dateISO}</p>
            <h3 className="display mt-1 text-[1.4rem]">{r.opportunity.title}</h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="border border-line p-4">
                <p className="text-sm font-semibold">Email readers will see</p>
                <p className="mt-2 font-medium">{r.emailSubject}</p>
                <p className="mt-1 text-ink-2">{r.emailIntro}</p>
                <p className="mt-2 text-ink-2">{r.opportunity.amount} · {r.opportunity.deadlineLabel}</p>
                <p className="mt-2 text-ink-2"><strong>Stay safe:</strong> {r.opportunity.scamCheck}</p>
              </div>
              <div className="border border-line p-4">
                <p className="text-sm font-semibold">Notification readers will see</p>
                <p className="mt-2 font-medium">{r.pushTitle}</p>
                <p className="mt-1 text-ink-2">{r.pushBody}</p>
              </div>
            </div>
            <AlertSendControls reminderKey={r.key}
              alreadyEmail={sentKeys.has(`${r.key}:email`)} alreadyPush={sentKeys.has(`${r.key}:push`)} />
          </article>
        ))}
        {upcoming.length === 0 && <p className="text-ink-2">No opening or closing dates are coming up. Add dates on the opportunities page data first.</p>}
      </section>
    </div>
  );
}
