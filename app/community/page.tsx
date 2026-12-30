import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CommunityHub } from "@/components/CommunityHub";
import { ogFor } from "@/lib/site";

export const metadata: Metadata = {
  title: "Community: Ask a Money Question, Share Prices",
  description: "Ask a money question in plain words, read clear answers, and share real prices you are seeing for food, gas, transport and data near you.",
  alternates: { canonical: "/community/" },
  ...ogFor("community", "EverydayNaira community", { path: "/community/", title: "Community: Ask a Money Question, Share Prices", description: "Ask a money question in plain words, read clear answers, and share real prices you are seeing for food, gas, transport and data near you." }),
};

export default function Community() {
  return <>
    <section className="gridlines border-b border-line"><div className="wrap pb-12 pt-8 md:pt-12">
      <Breadcrumbs items={[{ name: "Community", href: "/community/" }]} />
      <p className="mt-10 text-xs font-bold uppercase tracking-[0.18em] text-ink-2">EverydayNaira community</p>
      <h1 className="display mt-3 max-w-4xl text-[clamp(2.8rem,6.4vw,5rem)]">Ask. Answer. Share what things cost.</h1>
      <p className="mt-6 max-w-2xl text-[1.2rem] leading-relaxed text-ink-2">Money questions in plain words, clear answers, and real prices from people where you live. Everything is checked before it shows.</p>
    </div></section>
    <div className="wrap space-y-10 py-14 md:py-20">
      <CommunityHub />
      <aside className="border-t-2 border-ink pt-6"><h2 className="font-bold">Keep yourself safe</h2>
      <p className="mt-2 max-w-[75ch] leading-relaxed text-ink-2">Never share your PIN, password, one-time code or full account number here or anywhere. Prices people share can change fast, so always confirm before you pay. For urgent bank trouble, start with <Link prefetch={false} href="/help/" className="link font-semibold">money problem help</Link>.</p></aside>
    </div>
  </>;
}
