"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useAuth } from "@/lib/supabase/use-auth";

type Row = { id: string; display_name: string; body: string; created_at: string };

const TOPICS = ["Banking", "Charges", "Grants", "Rent", "Food prices", "Transport", "Data", "Saving", "Other"];

const ANSWERS = [
  { topic: "Banking", q: "My transfer failed but money left my account. What do I do first?", a: "Screenshot the debit and keep the session number. Report it to your bank and write down the complaint number. Many failed transfers return on their own, but do not just wait in silence.", href: "/bank-transfer-failed-but-debited-in-nigeria/", link: "Read the failed-transfer guide" },
  { topic: "Banking", q: "Someone sent a credit alert. How do I know the money is real?", a: "Open your bank app yourself and check if your balance went up. A text message alone proves nothing. Do not release goods or send money back because of pressure.", href: "/fake-credit-alert-in-nigeria/", link: "Read the fake-alert guide" },
  { topic: "Charges", q: "I saw a bank charge I do not understand. Can I challenge it?", a: "Yes. Screenshot it with the date, then ask your bank in writing what it is for. If it is wrong or repeated, ask for your money back and keep their reply.", href: "/bank-charges-in-nigeria-explained/", link: "See common bank charges explained" },
  { topic: "Grants", q: "Someone asked me to pay a fee to get a grant. Should I pay?", a: "No. Real grants do not ask you to pay an agent, send your PIN or one-time code, or rush because of a secret deadline. Check the programme on our grants page first.", href: "/opportunities/", link: "Check grants before you apply" },
  { topic: "Rent", q: "How much should I plan for rent, not just the rent itself?", a: "Plan for the full first payment: rent, agency, agreement, caution and moving costs. Use the rent calculator so the extra costs do not surprise you.", href: "/tools/", link: "Use the rent calculator" },
  { topic: "Data", q: "My data finishes too fast. How do I compare plans fairly?", a: "Compare the price for each gigabyte and how long the plan lasts, not just the big number on the advert. Our compare page works it out side by side.", href: "/compare/", link: "Compare data plans" },
];

function when(iso: string) {
  return new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
}
function field(body: string, name: string) {
  const line = body.split("\n").find((l) => l.toLowerCase().startsWith(name.toLowerCase() + ":"));
  return line ? line.slice(name.length + 1).trim() : "";
}

export function CommunityHub() {
  const { user } = useAuth();
  const startedAt = useRef<number | null>(null);
  const [tab, setTab] = useState<"questions" | "prices">("questions");
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("All");
  const [questions, setQuestions] = useState<Row[] | null>(null);
  const [prices, setPrices] = useState<Row[] | null>(null);
  const [profileName, setProfileName] = useState("");
  const [name, setName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [qTopic, setQTopic] = useState("Banking");
  const [question, setQuestion] = useState("");
  const [item, setItem] = useState("");
  const [price, setPrice] = useState("");
  const [place, setPlace] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { startedAt.current = Date.now(); }, []);

  useEffect(() => {
    const client = getSupabaseBrowser();
    if (!client) return;
    let live = true;
    // Editorial Desk replies (parent_id set) belong under their
    // question on the guide, not as separate community questions.
    // Falls back until the comment-replies migration has run.
    const load = async (slug: string, set: (r: Row[]) => void) => {
      const query = (withThread: boolean) => {
        const q = client.from("comments").select("id, display_name, body, created_at")
          .eq("post_slug", slug).eq("status", "approved");
        return (withThread ? q.is("parent_id", null) : q)
          .order("created_at", { ascending: false }).limit(50);
      };
      const first = await query(true);
      const { data } = first.error ? await query(false) : first;
      if (live) set((data ?? []) as unknown as Row[]);
    };
    load("community-questions", setQuestions);
    load("price-reports", setPrices);
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!user) return;
    const client = getSupabaseBrowser();
    if (!client) return;
    let live = true;
    client.from("profiles").select("display_name").eq("id", user.id).maybeSingle()
      .then(({ data }) => {
        if (!live) return;
        const meta = typeof user.user_metadata?.display_name === "string" ? user.user_metadata.display_name : "";
        setProfileName(((data?.display_name as string | null) ?? "") || meta);
      });
    return () => { live = false; };
  }, [user]);

  async function send(slug: string, body: string, done: string) {
    setError(null); setNotice(null);
    if (honeypot) return false;
    if (Date.now() - (startedAt.current ?? 0) < 3000) { setError("Please take a moment to write it well, then try again."); return false; }
    const displayName = (user ? profileName : name).trim();
    if (!displayName) { setError(user ? "Add your name in your dashboard first." : "Please enter your name."); return false; }
    const client = getSupabaseBrowser();
    if (!client) { setError("This is not open yet. Please try again soon."); return false; }
    setBusy(true);
    const { error: e } = await client.from("comments").insert({
      post_slug: slug, user_id: user?.id ?? null,
      guest_name: user ? null : displayName, display_name: displayName,
      body: body.slice(0, 2000), status: "pending",
    });
    setBusy(false);
    if (e) { setError("It did not send. Please try again."); return false; }
    setNotice(done); return true;
  }

  const shown = ANSWERS.filter((x) =>
    (topic === "All" || x.topic === topic) &&
    (x.q + " " + x.a).toLowerCase().includes(search.trim().toLowerCase()));

  const nameField = !user ? (
    <div><label htmlFor="community-name" className="label">Your name</label>
      <input id="community-name" className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="e.g. Adaeze O." autoComplete="name" /></div>
  ) : <p className="text-sm text-ink-2">Sending as <strong className="text-ink">{profileName || "your account"}</strong></p>;

  const trap = (
    <div aria-hidden className="hidden"><label>Website
      <input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></label></div>
  );

  return <div>
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Community">
      {([["questions", "Ask a money question"], ["prices", "Prices people are seeing"]] as const).map(([id, label]) =>
        <button key={id} role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setNotice(null); setError(null); }}
          className={`border px-4 py-2.5 font-semibold ${tab === id ? "border-ink bg-ink text-paper" : "border-line bg-card"}`}>{label}</button>)}
    </div>

    {tab === "questions" ? <>
      <div className="mt-8 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
        <div><label htmlFor="qa-search" className="label">Search common questions</label>
          <input id="qa-search" className="field" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. failed transfer, grant fee, data" /></div>
        <div className="flex flex-wrap gap-2">
          {["All", ...TOPICS.slice(0, 6)].map((t) =>
            <button key={t} onClick={() => setTopic(t)} aria-pressed={topic === t}
              className={`border px-3 py-1.5 text-sm font-semibold ${topic === t ? "border-ink bg-lime text-on-lime" : "border-line bg-card"}`}>{t}</button>)}
        </div>
      </div>

      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {shown.map((x) => <li key={x.q} className="border border-line bg-card p-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-3">{x.topic}</p>
          <h3 className="mt-2 text-lg font-bold leading-snug">{x.q}</h3>
          <p className="mt-2 leading-relaxed text-ink-2">{x.a}</p>
          <Link prefetch={false} href={x.href} className="link mt-3 inline-block font-semibold">{x.link}</Link>
        </li>)}
      </ul>
      {shown.length === 0 && <p className="mt-6 text-ink-2">No answer here yet for that search. Ask below and we will look at it.</p>}

      <h2 className="display mt-14 text-[clamp(1.7rem,3.5vw,2.5rem)]">Questions from readers</h2>
      {!isSupabaseConfigured() ? <p className="mt-3 text-ink-2">Questions are not open yet. Please check back soon.</p>
        : questions === null ? <p className="mt-3 text-ink-2">Loading questions…</p>
        : questions.length === 0 ? <p className="mt-3 max-w-[70ch] leading-relaxed text-ink-2">No reader questions have been approved yet. Yours could be the first — every question is checked before it shows here.</p>
        : <ul className="mt-5 space-y-4">{questions.map((r) => <li key={r.id} className="border border-line bg-card p-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-3">{field(r.body, "Topic") || "Money question"}</p>
            <p className="mt-2 font-semibold leading-relaxed">{field(r.body, "Question") || r.body}</p>
            <p className="mt-2 text-sm text-ink-3">{r.display_name} · {when(r.created_at)}</p>
          </li>)}</ul>}

      <form className="mt-10 border border-line bg-card p-6 md:p-8" onSubmit={(e) => {
        e.preventDefault();
        if (question.trim().length < 10) { setError("Please write your question in a full sentence."); return; }
        void send("community-questions", `Topic: ${qTopic}\nQuestion: ${question.trim()}`, "Thank you. Your question has been sent. We check every question before it shows here.").then((ok) => { if (ok) setQuestion(""); });
      }}>
        <h2 className="text-xl font-bold">Ask your question</h2>
        <p className="mt-1.5 max-w-[70ch] leading-relaxed text-ink-2">Ask in plain words. Do not put your account number, PIN, password or one-time code. We check every question before it shows.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">{nameField}
          <div><label htmlFor="q-topic" className="label">What is it about?</label>
            <select id="q-topic" className="field" value={qTopic} onChange={(e) => setQTopic(e.target.value)}>
              {TOPICS.map((t) => <option key={t}>{t}</option>)}</select></div>
        </div>
        <div className="mt-4"><label htmlFor="q-body" className="label">Your question</label>
          <textarea id="q-body" className="field" rows={4} maxLength={1000} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="e.g. My bank took a charge twice for one transfer. How do I get one back?" /></div>
        {trap}
        {error && <p role="alert" className="mt-4 font-medium">{error}</p>}
        {notice && <p className="mt-4 font-medium">{notice}</p>}
        <button disabled={busy} className="btn btn-primary mt-5 !py-2.5 text-sm">{busy ? "Sending…" : "Send question"}</button>
      </form>
    </> : <>
      <p className="mt-8 max-w-[75ch] leading-relaxed text-ink-2">Real prices from real places help everybody plan. Tell us what you paid, where, and when. We check every report before it shows, and we always show the date — prices change.</p>
      {!isSupabaseConfigured() ? <p className="mt-4 text-ink-2">Price reports are not open yet. Please check back soon.</p>
        : prices === null ? <p className="mt-4 text-ink-2">Loading prices…</p>
        : prices.length === 0 ? <p className="mt-4 max-w-[70ch] leading-relaxed text-ink-2">No prices have been approved yet. Report the first one below — for example rice, cooking gas, transport or data in your area.</p>
        : <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{prices.map((r) => <li key={r.id} className="border border-line bg-card p-5">
            <p className="font-bold leading-snug">{field(r.body, "Item") || "Price report"}</p>
            <p className="display mt-2 text-3xl">{field(r.body, "Price")}</p>
            <p className="mt-2 leading-relaxed text-ink-2">{field(r.body, "Place")}{field(r.body, "Note") ? ` — ${field(r.body, "Note")}` : ""}</p>
            <p className="mt-3 text-sm text-ink-3">Seen by {r.display_name} · {when(r.created_at)}</p>
          </li>)}</ul>}

      <form className="mt-10 border border-line bg-card p-6 md:p-8" onSubmit={(e) => {
        e.preventDefault();
        if (!item.trim() || !price.trim() || !place.trim()) { setError("Please fill in what you bought, the price and where you saw it."); return; }
        void send("price-reports", `Item: ${item.trim()}\nPrice: ${price.trim()}\nPlace: ${place.trim()}${note.trim() ? `\nNote: ${note.trim()}` : ""}`, "Thank you. Your price has been sent. We check every report before it shows here.").then((ok) => { if (ok) { setItem(""); setPrice(""); setPlace(""); setNote(""); } });
      }}>
        <h2 className="text-xl font-bold">Report a price you saw</h2>
        <p className="mt-1.5 leading-relaxed text-ink-2">Only report a price you truly saw or paid. Say the size clearly, for example “50kg bag” or “12.5kg refill”.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">{nameField}
          <div><label htmlFor="p-item" className="label">What did you buy?</label>
            <input id="p-item" className="field" value={item} onChange={(e) => setItem(e.target.value)} maxLength={120} placeholder="e.g. Rice, 50kg bag" /></div>
          <div><label htmlFor="p-price" className="label">Price</label>
            <input id="p-price" className="field" value={price} onChange={(e) => setPrice(e.target.value)} maxLength={40} placeholder="e.g. ₦92,000" /></div>
          <div><label htmlFor="p-place" className="label">Where?</label>
            <input id="p-place" className="field" value={place} onChange={(e) => setPlace(e.target.value)} maxLength={120} placeholder="e.g. Rumuodumaya Market, Port Harcourt" /></div>
        </div>
        <div className="mt-4"><label htmlFor="p-note" className="label">Anything else? (optional)</label>
          <input id="p-note" className="field" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="e.g. It was ₦85,000 last month" /></div>
        {trap}
        {error && <p role="alert" className="mt-4 font-medium">{error}</p>}
        {notice && <p className="mt-4 font-medium">{notice}</p>}
        <button disabled={busy} className="btn btn-primary mt-5 !py-2.5 text-sm">{busy ? "Sending…" : "Send price"}</button>
      </form>
    </>}
  </div>;
}
