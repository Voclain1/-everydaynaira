"use client";

import { useMemo, useState, useTransition } from "react";

import {
  approveNewsletterSend,
  createNewsletterDraft,
  sendNewsletterTest,
  syncNewsletterAudience,
} from "@/app/admin/newsletter/actions";
import {
  newArticleEmail,
  weeklyDigestEmail,
  type NewsletterPost,
} from "@/lib/newsletter-templates";

/**
 * Newsletter composer: pick guides, preview the exact email, sync the
 * audience, create a Brevo draft, send a test to the admin, and only then
 * approve the real send by typing SEND. Nothing sends automatically.
 */
export function NewsletterAdmin({ posts }: { posts: NewsletterPost[] }) {
  const [kind, setKind] = useState<"weekly" | "article">("weekly");
  const [selected, setSelected] = useState<string[]>(posts.slice(0, 5).map((p) => p.slug));
  const [intro, setIntro] = useState("");
  const [campaignId, setCampaignId] = useState<number | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const chosen = useMemo(
    () => selected.map((s) => posts.find((p) => p.slug === s)).filter((p): p is NewsletterPost => Boolean(p)),
    [posts, selected],
  );

  const preview = useMemo(() => {
    if (chosen.length === 0) return null;
    const dateLabel = new Date().toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Africa/Lagos",
    });
    return kind === "weekly"
      ? weeklyDigestEmail(chosen, { intro, dateLabel })
      : newArticleEmail(chosen[0], { intro });
  }, [chosen, intro, kind]);

  function toggle(slug: string) {
    setCampaignId(null);
    setSelected((prev) => {
      if (kind === "article") return [slug];
      return prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug].slice(0, 5);
    });
  }

  function run(fn: () => Promise<{ ok: boolean; message: string; campaignId?: number }>) {
    startTransition(async () => {
      const r = await fn();
      setMessage(r.message);
      if (r.campaignId) setCampaignId(r.campaignId);
    });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Campaign type">
          {(
            [
              ["weekly", "Weekly digest (up to 5 guides)"],
              ["article", "New article (1 guide)"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setKind(value);
                setCampaignId(null);
                setSelected(value === "article" ? posts.slice(0, 1).map((p) => p.slug) : posts.slice(0, 5).map((p) => p.slug));
              }}
              className={`btn ${kind === value ? "btn-primary" : "btn-ghost"} !py-2 !px-3 text-sm`}
              aria-pressed={kind === value}
            >
              {label}
            </button>
          ))}
        </div>

        <label className="mt-6 block text-sm font-semibold" htmlFor="nl-intro">
          Intro line (optional, plain and friendly)
        </label>
        <textarea
          id="nl-intro"
          value={intro}
          onChange={(e) => {
            setIntro(e.target.value);
            setCampaignId(null);
          }}
          rows={3}
          maxLength={600}
          placeholder="e.g. Salary week is here — three checks before the money finishes."
          className="field mt-2 w-full"
        />

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold">
            Guides ({chosen.length} selected, newest first)
          </legend>
          <div className="mt-3 max-h-80 space-y-2 overflow-y-auto border border-line bg-card p-3">
            {posts.slice(0, 30).map((p) => (
              <label key={p.slug} className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type={kind === "article" ? "radio" : "checkbox"}
                  name="nl-post"
                  checked={selected.includes(p.slug)}
                  onChange={() => toggle(p.slug)}
                  className="mt-1"
                />
                <span>
                  <span className="font-medium">{p.title}</span>
                  <span className="block text-ink-3">
                    {p.category} · {p.date}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 space-y-3 border border-line bg-card p-4">
          <p className="text-sm font-semibold">Send workflow — in this order</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={pending} onClick={() => run(syncNewsletterAudience)} className="btn btn-ghost !py-2 !px-3 text-sm disabled:opacity-60">
              1. Sync audience to Brevo
            </button>
            <button
              type="button"
              disabled={pending || chosen.length === 0}
              onClick={() => run(() => createNewsletterDraft({ kind, slugs: selected, intro }))}
              className="btn btn-ghost !py-2 !px-3 text-sm disabled:opacity-60"
            >
              2. Create Brevo draft
            </button>
            <button
              type="button"
              disabled={pending || !campaignId}
              onClick={() => campaignId && run(() => sendNewsletterTest(campaignId))}
              className="btn btn-ghost !py-2 !px-3 text-sm disabled:opacity-60"
            >
              3. Send test to me
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="nl-confirm" className="text-sm">
              4. Type <strong>SEND</strong> to approve:
            </label>
            <input
              id="nl-confirm"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              className="field !w-28 !py-2"
              autoComplete="off"
            />
            <button
              type="button"
              disabled={pending || !campaignId || confirmation !== "SEND"}
              onClick={() =>
                campaignId &&
                run(async () => {
                  const r = await approveNewsletterSend({ campaignId, confirmation });
                  if (r.ok) setConfirmation("");
                  return r;
                })
              }
              className="btn btn-primary !py-2 !px-3 text-sm disabled:opacity-60"
            >
              Send to subscribers
            </button>
          </div>
          {message && (
            <p role="status" className="text-sm text-ink-2">
              {message}
            </p>
          )}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold">Preview — exact email subscribers get</p>
        {preview ? (
          <>
            <p className="mt-2 text-sm text-ink-2">
              Subject: <strong className="text-ink">{preview.subject}</strong>
            </p>
            <iframe
              title="Newsletter email preview"
              srcDoc={preview.html}
              sandbox=""
              className="mt-3 h-[720px] w-full border border-line bg-white"
            />
            <p className="mt-2 text-sm text-ink-3">
              The unsubscribe link shows as a placeholder here; Brevo replaces it with a
              per-reader link when the campaign sends.
            </p>
          </>
        ) : (
          <p className="mt-3 text-ink-2">Pick at least one guide to preview.</p>
        )}
      </div>
    </div>
  );
}
