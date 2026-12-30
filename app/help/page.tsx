import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProblemSolver } from "@/components/ProblemSolver";
import { ogFor } from "@/lib/site";

export const metadata: Metadata = {
  title: "Money Problem? Start Here",
  description: "Failed transfer, fake alert, restricted account, unknown charge or loan-app trouble. Answer a few questions and see what to do first, in plain words.",
  alternates: { canonical: "/help/" },
  ...ogFor("help", "Money problem? Start here", { path: "/help/", title: "Money Problem? Start Here", description: "Failed transfer, fake alert, restricted account, unknown charge or loan-app trouble. Answer a few questions and see what to do first, in plain words." }),
};

export default function Help() {
  return <>
    <section className="gridlines border-b border-line"><div className="wrap pb-12 pt-8 md:pt-12">
      <Breadcrumbs items={[{ name: "Help", href: "/help/" }]} />
      <p className="mt-10 text-xs font-bold uppercase tracking-[0.18em] text-ink-2">Start here</p>
      <h1 className="display mt-3 max-w-4xl text-[clamp(2.8rem,6.4vw,5rem)]">Money problem? Start here</h1>
      <p className="mt-6 max-w-2xl text-[1.2rem] leading-relaxed text-ink-2">Pick what happened. Answer a few short questions. We will show you what to do first, in plain words.</p>
    </div></section>
    <div className="wrap space-y-10 py-14 md:py-20">
      <ProblemSolver />
      <aside className="border-t-2 border-ink pt-6"><h2 className="font-bold">Please note</h2>
      <p className="mt-2 max-w-[75ch] leading-relaxed text-ink-2">This page gives general help, not personal money advice. Never share your PIN, password or one-time code with anybody, even if they say they are from your bank. <Link prefetch={false} href="/guides/" className="link font-semibold">See all guides</Link></p></aside>
    </div>
  </>;
}
