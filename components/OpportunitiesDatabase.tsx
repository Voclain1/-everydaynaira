"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { OPPORTUNITY_AUDIENCES, OPPORTUNITY_DATABASE, OPPORTUNITY_STATUSES, OPPORTUNITY_TYPES, type Opportunity } from "@/lib/opportunities";
import { NewsletterForm } from "@/components/Newsletter";
import { PushToggle } from "@/components/PushToggle";

function daysUntil(iso: string | undefined, today: number | null) {
  if (!iso || today === null) return null;
  return Math.ceil((Date.parse(iso + "T23:59:59+01:00") - today) / 86400000);
}
function deadlineText(x: Opportunity, today: number | null) {
  const d = daysUntil(x.deadlineISO, today);
  if (d !== null) return d < 0 ? "Deadline passed — verify" : d === 0 ? "Closes today" : `${d} day${d === 1 ? "" : "s"} left`;
  const o = daysUntil(x.opensISO, today);
  if (o !== null && o > 0) return `Opens in ${o} day${o === 1 ? "" : "s"}`;
  return x.deadlineLabel;
}
const statusStyle: Record<string, string> = {
  Open: "bg-lime text-on-lime", "Opens soon": "bg-panel text-lime",
  "No portal yet": "bg-danger text-white", "Check status": "bg-paper-2 text-ink border border-line",
};

export function OpportunitiesDatabase() {
  const [query, setQuery] = useState(""); const [type, setType] = useState("All types");
  const [audience, setAudience] = useState("Everyone"); const [status, setStatus] = useState("All statuses");
  const [sort, setSort] = useState("deadline"); const [today, setToday] = useState<number | null>(null);
  const [alertTopics, setAlertTopics] = useState<string[]>([]);
  const [scamText, setScamText] = useState(""); const [scamResult, setScamResult] = useState<string[]>([]);
  useEffect(() => { const t = setTimeout(() => {
    setToday(Date.now());
    try { setAlertTopics(JSON.parse(localStorage.getItem("everydaynaira-opportunity-alerts") || "[]")); } catch { /* ignore */ }
  }, 0); return () => clearTimeout(t); }, []);
  const rows = useMemo(() => OPPORTUNITY_DATABASE.filter(x =>
    (type === "All types" || x.type === type) &&
    (audience === "Everyone" || x.audiences.includes(audience)) &&
    (status === "All statuses" || x.status === status) &&
    `${x.title} ${x.type} ${x.summary} ${x.audiences.join(" ")}`.toLowerCase().includes(query.toLowerCase())
  ).sort((a, b) => sort === "title" ? a.title.localeCompare(b.title)
    : (a.deadlineISO || a.opensISO || "9999").localeCompare(b.deadlineISO || b.opensISO || "9999")),
  [query, type, audience, status, sort]);
  const toggleTopic = (topic: string) => {
    const next = alertTopics.includes(topic) ? alertTopics.filter(x => x !== topic) : [...alertTopics, topic];
    setAlertTopics(next); localStorage.setItem("everydaynaira-opportunity-alerts", JSON.stringify(next));
  };
  const checkScam = () => {
    const t = scamText.toLowerCase(); const flags: string[] = [];
    if (/pay|fee|₦|naira|transfer|registration charge/.test(t)) flags.push("It mentions payment or a fee — real grants should not charge you to apply.");
    if (/whatsapp|telegram|dm me|inbox/.test(t)) flags.push("It pushes you to WhatsApp/Telegram/DM instead of an official portal.");
    if (/otp|pin|bvn|nin|password/.test(t)) flags.push("It asks for OTP, PIN, BVN, NIN or password — never share these to apply.");
    if (/urgent|today only|slots? (left|remaining)|hurry|expires in/.test(t)) flags.push("It uses urgency pressure — slow down and verify on the official channel.");
    if (/bit\.ly|tinyurl|t\.me|wa\.me/.test(t)) flags.push("It uses a shortened/chat link that hides the real destination.");
    setScamResult(flags.length ? flags : ["No common red flag found in that text. Still verify the official channel above before applying — this check cannot confirm a programme is real."]);
  };
  const select = "field h-11 w-full text-sm";
  return <>
    <section className="border-b border-line bg-panel text-panel-ink"><div className="wrap py-8 md:py-12">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime">Opportunities database · verified status</p>
      <h1 className="display mt-2 text-[clamp(2rem,7vw,4rem)] leading-[1.02]">Know before you apply.<br/>Act before deadline.</h1>
      <p className="mt-4 max-w-prose text-panel-ink/75">Grants and programmes with honest status labels. “No portal yet” means do not pay anyone to apply.</p>
      <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <label className="sr-only" htmlFor="opp-search">Search opportunities</label>
        <input id="opp-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search grant, student, women…" className={`${select} lg:col-span-1`} />
        <select aria-label="Type" value={type} onChange={e => setType(e.target.value)} className={select}>{OPPORTUNITY_TYPES.map(x => <option key={x}>{x}</option>)}</select>
        <select aria-label="Who it is for" value={audience} onChange={e => setAudience(e.target.value)} className={select}>{OPPORTUNITY_AUDIENCES.map(x => <option key={x}>{x}</option>)}</select>
        <select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)} className={select}>{OPPORTUNITY_STATUSES.map(x => <option key={x}>{x}</option>)}</select>
        <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)} className={select}><option value="deadline">Deadline first</option><option value="title">Name A–Z</option></select>
      </div>
    </div></section>
    <section className="wrap py-8 md:py-12">
      <p role="status" className="text-sm font-semibold text-ink-2">{rows.length} opportunit{rows.length === 1 ? "y" : "ies"} shown</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {rows.map(x => <article key={x.id} className="hub-card flex flex-col rounded-2xl border border-line bg-card p-5">
          <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle[x.status]}`}>{x.status}</span><span className="text-xs font-bold uppercase tracking-wide text-ink-2">{x.type}</span><span className="ml-auto text-sm font-bold">{deadlineText(x, today)}</span></div>
          <h2 className="list-title-featured mt-4">{x.title}</h2>
          <p className="mt-2 text-ink-2">{x.summary}</p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div><dt className="font-bold text-ink-2">Amount</dt><dd>{x.amount}</dd></div>
            <div><dt className="font-bold text-ink-2">Deadline</dt><dd>{x.deadlineLabel}</dd></div>
            <div><dt className="font-bold text-ink-2">For</dt><dd>{x.audiences.join(", ")}</dd></div>
            <div><dt className="font-bold text-ink-2">Official channel</dt><dd>{x.officialChannel}</dd></div>
          </dl>
          <p className="mt-4 rounded-xl bg-lime-wash p-3 text-sm"><strong>Scam check:</strong> {x.scamCheck}</p>
          <div className="mt-4 flex items-center justify-between gap-3 pt-1 mt-auto">
            <span className="text-xs text-ink-3">Checked {x.lastChecked}</span>
            <Link prefetch={false} href={x.href} className="btn btn-ghost !px-4 !py-2 text-sm">Read guide →</Link>
          </div>
        </article>)}
      </div>
      {rows.length === 0 && <p className="mt-6 rounded-2xl border border-line bg-card p-6">Nothing matches those filters yet. Try “Everyone” or clear the search.</p>}
    </section>
    <section className="border-y border-line bg-paper-2/60"><div className="wrap grid gap-8 py-10 md:grid-cols-2">
      <div>
        <h2 className="display text-3xl">Check a message before you trust it</h2>
        <p className="mt-2 text-ink-2">Paste a grant message or link text. We flag common scam signs — we cannot confirm a programme is real.</p>
        <label className="sr-only" htmlFor="scam-text">Message to check</label>
        <textarea id="scam-text" value={scamText} onChange={e => setScamText(e.target.value)} rows={4} placeholder="Paste the message here…" className="field mt-4 w-full" />
        <button type="button" onClick={checkScam} className="btn btn-primary mt-3">Run scam check</button>
        {scamResult.length > 0 && <ul role="status" className="mt-4 space-y-2">{scamResult.map(x => <li key={x} className="rounded-xl border border-line bg-card p-3 text-sm">{x}</li>)}</ul>}
      </div>
      <div>
        <h2 className="display text-3xl">Deadline alerts</h2>
        <p className="mt-2 text-ink-2">Pick topics, then opt in by email or browser notification. Nothing is sent unless you opt in.</p>
        <div className="mt-4 flex flex-wrap gap-2">{["Grants", "Student", "Women", "Entrepreneur", "Deadlines"].map(topic =>
          <button key={topic} type="button" aria-pressed={alertTopics.includes(topic)} onClick={() => toggleTopic(topic)}
            className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold ${alertTopics.includes(topic) ? "border-ink bg-lime text-on-lime" : "border-line bg-card"}`}>{topic}</button>)}
        </div>
        <div className="mt-5"><NewsletterForm source="opportunities-alerts" /></div>
        <div className="mt-4"><PushToggle /></div>
        <p className="mt-3 text-xs text-ink-3">Topic choices are saved on this device for now; email/push opt-in uses the existing EverydayNaira systems.</p>
      </div>
    </div></section>
  </>;
}
