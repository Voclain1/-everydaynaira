import Link from "next/link";
import { Breadcrumbs } from "./Breadcrumbs";
import { JsonLd } from "./JsonLd";
import { absUrl } from "@/lib/site";
import type { PlacePage } from "@/lib/places";

export function PlaceIndex({ title, intro, pages, base }: { title: string; intro: string; pages: PlacePage[]; base: string }) {
  return (
    <>
      <section className="gridlines border-b border-line"><div className="wrap pb-12 pt-8 md:pt-12">
        <Breadcrumbs items={[{ name: title, href: base }]} />
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.18em] text-ink-2">Checked 26 December 2026</p>
        <h1 className="display mt-3 max-w-4xl text-[clamp(2.8rem,6.4vw,5rem)]">{title}</h1>
        <p className="mt-6 max-w-2xl text-[1.2rem] leading-relaxed text-ink-2">{intro}</p>
      </div></section>
      <div className="wrap py-12 md:py-16">
        <div className="grid gap-5 sm:grid-cols-2">
          {pages.map((p) => (
            <Link key={p.slug} prefetch={false} href={`${base}${p.slug}/`} className="group rounded-xl border border-line bg-card p-6 transition hover:-translate-y-0.5 hover:border-ink">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-2">{p.kind === "state" ? "Place" : "Life"}</p>
              <h2 className="display mt-2 text-3xl group-hover:underline decoration-lime-deep decoration-2 underline-offset-4">{p.name}</h2>
              <p className="mt-3 leading-relaxed text-ink-2">{p.description}</p>
              <p className="mt-4 font-semibold">Open page →</p>
            </Link>
          ))}
        </div>
        <aside className="mt-10 border-t-2 border-ink pt-6">
          <h2 className="font-bold">Keep going</h2>
          <p className="mt-2 max-w-[75ch] leading-relaxed text-ink-2">
            Check <Link prefetch={false} href="/today/" className="link font-semibold">prices today</Link>, see{" "}
            <Link prefetch={false} href="/opportunities/" className="link font-semibold">grants and programmes</Link>, use{" "}
            <Link prefetch={false} href="/tools/" className="link font-semibold">calculators</Link>, or{" "}
            <Link prefetch={false} href="/community/" className="link font-semibold">share a price near you</Link>.
          </p>
        </aside>
      </div>
    </>
  );
}

export function PlaceDetail({ page, base, others }: { page: PlacePage; base: string; others: PlacePage[] }) {
  const url = `${base}${page.slug}/`;
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: page.title,
        description: page.description,
        url: absUrl(url),
        dateModified: "2026-12-26",
        inLanguage: "en-NG",
      }} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }} />
      <section className="gridlines border-b border-line"><div className="wrap pb-12 pt-8 md:pt-12">
        <Breadcrumbs items={[{ name: page.kind === "state" ? "States" : "Life", href: base }, { name: page.name, href: url }]} />
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.18em] text-ink-2">Checked {page.checked} · Plain words</p>
        <h1 className="display mt-3 max-w-4xl text-[clamp(2.6rem,6vw,4.8rem)]">{page.title}</h1>
        <p className="mt-6 max-w-3xl text-[1.2rem] leading-relaxed text-ink-2">{page.intro}</p>
      </div></section>

      <div className="wrap grid gap-12 py-12 md:py-16 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-12">
          <section className="rounded-xl border border-ink bg-panel p-6 text-paper md:p-8">
            <h2 className="display text-3xl text-lime">What to know now</h2>
            <ul className="mt-5 space-y-4 leading-relaxed">
              {page.now.map((n) => <li key={n} className="border-t border-paper/20 pt-4 first:border-t-0 first:pt-0">{n}</li>)}
            </ul>
          </section>

          {page.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="display text-[clamp(1.8rem,4vw,2.6rem)]">{s.heading}</h2>
              <p className="mt-4 max-w-[75ch] text-lg leading-relaxed text-ink-2">{s.body}</p>
              <ul className="mt-5 space-y-3">
                {s.points.map((pt) => <li key={pt} className="flex gap-3 leading-relaxed"><span className="marker mt-2 shrink-0" aria-hidden /><span>{pt}</span></li>)}
              </ul>
            </section>
          ))}

          <section>
            <h2 className="display text-[clamp(1.8rem,4vw,2.6rem)]">Questions people ask</h2>
            <div className="mt-6 divide-y divide-line border-y border-line">
              {page.faqs.map((f) => (
                <div key={f.q} className="py-5">
                  <h3 className="font-bold">{f.q}</h3>
                  <p className="mt-2 max-w-[75ch] leading-relaxed text-ink-2">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-8 lg:sticky lg:top-32 lg:self-start">
          <section className="rounded-xl border border-line bg-card p-6">
            <h2 className="font-bold">Quick checklist</h2>
            <ul className="mt-4 space-y-3 text-[0.95rem] leading-relaxed">
              {page.checklist.map((c) => <li key={c} className="flex gap-2"><span aria-hidden>✓</span><span>{c}</span></li>)}
            </ul>
          </section>
          <section className="rounded-xl border border-line bg-lime-wash p-6">
            <h2 className="font-bold">Watch out for</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-[0.95rem] leading-relaxed">
              {page.watch.map((w) => <li key={w}>{w}</li>)}
            </ul>
          </section>
          <nav aria-label="More pages like this" className="border-t-2 border-ink pt-5">
            <h2 className="font-bold">More like this</h2>
            <ul className="mt-3 space-y-2">
              {others.filter((o) => o.slug !== page.slug).map((o) => (
                <li key={o.slug}><Link prefetch={false} href={`${base}${o.slug}/`} className="link font-semibold">{o.name}</Link></li>
              ))}
              <li><Link prefetch={false} href={page.kind === "state" ? "/life/" : "/states/"} className="link font-semibold">{page.kind === "state" ? "Money by life stage" : "Money by state"}</Link></li>
            </ul>
          </nav>
        </aside>
      </div>

      <section className="border-t border-line bg-paper-2/60"><div className="wrap py-12">
        <h2 className="display text-3xl">Useful next steps</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {page.links.map((l) => (
            <Link key={l.href + l.label} prefetch={false} href={l.href} className="rounded-xl border border-line bg-card p-5 transition hover:border-ink">
              <span className="font-bold">{l.label}</span>
              <span className="mt-2 block text-sm leading-relaxed text-ink-2">{l.note}</span>
            </Link>
          ))}
        </div>
        <p className="mt-8 max-w-[75ch] text-sm leading-relaxed text-ink-2">
          Prices and dates change. We show when this page was checked and link to dated guides. Before a big payment, confirm the price, date and place to apply. This page gives general help, not personal money advice.
        </p>
      </div></section>
    </>
  );
}
