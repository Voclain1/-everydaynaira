import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CompareHub } from "@/components/CompareHub";
import { ogFor } from "@/lib/site";

export const metadata: Metadata = {
  title: "Compare Bank Charges, Savings and Data Plans",
  description: "Compare bank charges, savings pay and data plans side by side in plain words. See the full cost before you pay.",
  alternates: { canonical: "/compare/" },
  ...ogFor("compare", "Compare before you pay", { path: "/compare/", title: "Compare Bank Charges, Savings and Data Plans", description: "Compare bank charges, savings pay and data plans side by side in plain words. See the full cost before you pay." }),
};

const CHECKS = [
  ["Bank charges", "Look past the monthly charge. Count transfers, card charges and cash charges too.", "/bank-charges-in-nigeria-explained/", "Read the bank charges guide"],
  ["Savings", "Ask who holds the money, how fast you can take it out, and what happens if you leave early.", "/saving/", "Read saving guides"],
  ["Data plans", "A cheap plan that ends before you use it is not cheap. Check cost, size and days together.", "/tools/#data-cost-calculator", "Check a data plan"],
] as const;

export default function Compare() {
  return <>
    <section className="gridlines border-b border-line"><div className="wrap pb-12 pt-8 md:pt-12">
      <Breadcrumbs items={[{ name: "Compare", href: "/compare/" }]} />
      <p className="mt-10 text-xs font-bold uppercase tracking-[0.18em] text-ink-2">Check before you pay</p>
      <h1 className="display mt-3 max-w-4xl text-[clamp(2.8rem,6.4vw,5rem)]">Compare the full cost, not just the sweet price</h1>
      <p className="mt-6 max-w-2xl text-[1.2rem] leading-relaxed text-ink-2">Put bank charges, savings and data plans side by side. Clear numbers, plain words, no name placed first for money.</p>
    </div></section>
    <div className="wrap space-y-10 py-14 md:py-20">
      <CompareHub />
      <section>
        <h2 className="display text-[clamp(1.8rem,4vw,2.8rem)]">Before you choose</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">{CHECKS.map(([title, body, href, label]) =>
          <article key={title} className="border border-line bg-card p-6">
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="mt-3 leading-relaxed text-ink-2">{body}</p>
            <Link prefetch={false} href={href} className="link mt-5 inline-block font-semibold">{label}</Link>
          </article>)}</div>
      </section>
      <aside className="border-t-2 border-ink pt-6"><h2 className="font-bold">Please note</h2>
      <p className="mt-2 max-w-[75ch] leading-relaxed text-ink-2">This page helps you compare. It is not personal money advice. Prices and pay can change, so check the final offer before you pay or move your money.</p></aside>
    </div>
  </>;
}
