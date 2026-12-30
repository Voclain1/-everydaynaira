import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PostCard } from "@/components/PostCard";
import { LogoMark } from "@/components/Logo";
import { getAllPosts } from "@/lib/content";
import { AUTHORS, absUrl, ogFor } from "@/lib/site";

export const metadata: Metadata = {
  title: "Authors",
  description: "Meet the EverydayNaira Editorial Desk, Research Desk and founder-editor behind our practical, trustworthy personal finance content for Nigerians.",
  alternates: { canonical: "/authors/" },
  ...ogFor("authors", "Who writes EverydayNaira", { path: "/authors/", title: "Authors", description: "Meet the EverydayNaira Editorial Desk, Research Desk and founder-editor behind our practical, trustworthy personal finance content for Nigerians." }),
};


export default function Authors() {
  const a = AUTHORS.benedict;
  const desks = [AUTHORS["editorial-desk"], AUTHORS["research-desk"]] as const;
  const allPosts = getAllPosts();
  const deskPosts = (slug: string) => allPosts.filter((p) => p.author === slug);
  return (
    <>
      <section className="gridlines border-b border-line">
        <div className="wrap pb-12 pt-8 md:pt-12">
          <Breadcrumbs items={[{ name: "Authors", href: "/authors/" }]} />
          <h1 className="display mt-10 text-[clamp(2.8rem,6.4vw,5rem)]">Who writes EverydayNaira</h1>
          <p className="mt-6 max-w-2xl text-[1.2rem] leading-relaxed text-ink-2">
            Our Founder & Editor-in-Chief writes EverydayNaira’s flagship guides himself; two transparent team desks — Editorial and Research — write the rest, and he reviews everything they publish.
          </p>
        </div>
      </section>

      <div className="wrap py-14 md:py-20">
        <div className="max-w-[68ch] space-y-4 text-lg leading-relaxed text-ink-2">
          <p>EverydayNaira is not a large newsroom. It is an independent publication, with a strong focus on clarity, honesty, and useful financial explainers for everyday Nigerians.</p>
          <p>Flagship guides carry Benedict Arinze Belolisah’s own byline. Other bylines are team desks, not invented people: the <strong>Editorial Desk</strong> covers guides, explainers and consumer help, and the <strong>Research Desk</strong> covers data, rates, trackers and calculators. Every desk article is reviewed by Benedict, our Founder &amp; Editor-in-Chief, before it is published.</p>
          <p>Our content is educational, not personalised financial advice. The goal is to explain money topics clearly and responsibly, not to tell readers what financial decision to make.</p>
        </div>

        <section id="founder-editor" className="mt-14 grid border border-ink bg-card lg:grid-cols-[22rem_1fr]">
          <div className="flex flex-col justify-between gap-10 bg-panel p-8 text-panel-ink">
            <p className="text-sm text-panel-ink/60">Founder &amp; Editor-in-Chief — reviewer of every guide</p>
            <div>
              <Image src={a.image!} alt={a.name} width={352} height={440} className="aspect-[4/5] w-44 max-w-full border-2 border-lime object-cover object-top" />
              <h2 className="mt-6 text-[2rem] font-bold leading-tight tracking-[-0.035em]">{a.name}</h2>
              <p className="mt-1 text-panel-ink/70">{a.role}</p>
            </div>
          </div>
          <div className="p-8 sm:p-10">
            <div className="max-w-[65ch] space-y-4 text-[1.05rem] leading-relaxed text-ink-2">
              <p>{a.bio}</p>
              <p>The site was built to make everyday money topics easier to understand without jargon, pressure, or false promises. Instead of publishing content that sounds clever but leaves readers confused, EverydayNaira focuses on clear explanations, grounded examples, and practical guidance around budgeting, saving, banking, debt, salary management, and everyday financial decisions.</p>
              <p>As editor-in-chief, Benedict sets the standards, reviews every desk article, and checks claims against sources with a strong emphasis on clarity, source quality, and reader trust. The goal is not to sound like a financial adviser. The goal is to explain what matters, what to watch out for, and what readers need to understand before making their own decisions.</p>
              <p>EverydayNaira publishes educational content only. It does not provide personalised financial advice, legal advice, loan recommendations, or investment advice.</p>
            </div>
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Areas covered">
              {a.expertise.map((e) => (
                <li key={e} className="border border-line px-3 py-1.5 text-sm">{e}</li>
              ))}
            </ul>
            {a.sameAs ? (
              <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] font-medium">
                {a.sameAs.map((href) => (
                  <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="link">
                    {href.includes("github.com")
                      ? "Benedict on GitHub"
                      : href.includes("linkedin.com")
                        ? "Benedict on LinkedIn"
                        : "EverydayNaira on Facebook"}
                  </a>
                ))}
                <Link prefetch={false} href="/press/" className="link">Press and citing us</Link>
              </p>
            ) : null}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-[1.8rem] font-bold leading-tight tracking-[-0.03em]">Flagship guides by Benedict</h2>
          <p className="mt-2 text-ink-2">{deskPosts("benedict").length} guides written by our Founder &amp; Editor-in-Chief.</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {deskPosts("benedict").slice(0, 6).map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>

        {desks.map((desk) => (
          <section key={desk.slug} id={desk.slug} className="mt-14 border border-ink bg-card p-8 sm:p-10">
            <div className="flex flex-wrap items-center gap-5">
              <span className="shrink-0" role="img" aria-label="EverydayNaira logo"><LogoMark size={64} /></span>
              <div>
                <h2 className="text-[1.8rem] font-bold leading-tight tracking-[-0.03em]">{desk.name}</h2>
                <p className="mt-1 text-ink-2">{desk.role} · {deskPosts(desk.slug).length} guides</p>
              </div>
            </div>
            <p className="mt-5 max-w-[65ch] leading-relaxed text-ink-2">{desk.bio}</p>
            <p className="mt-3 max-w-[65ch] leading-relaxed text-ink-2">
              Reviewed by <Link prefetch={false} href={a.url} className="link font-medium">{a.name}</Link>, Founder &amp; Editor-in-Chief.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${desk.name} areas covered`}>
              {desk.expertise.map((e) => (
                <li key={e} className="border border-line px-3 py-1.5 text-sm">{e}</li>
              ))}
            </ul>
            <h3 className="mt-10 text-xl font-bold tracking-[-0.025em]">Latest from the {desk.name.replace("EverydayNaira ", "")}</h3>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {deskPosts(desk.slug).slice(0, 6).map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          </section>
        ))}

        <section className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="border border-line bg-card p-7">
            <h2 className="text-xl font-bold tracking-[-0.025em]">Editorial structure</h2>
            <p className="mt-3 leading-relaxed text-ink-2">
              EverydayNaira is independently run. Desk bylines describe the team function behind an article — Editorial for guides and consumer help, Research for data, rates, trackers and calculators — never an invented person or photo. Some content may be developed with the help of research tools and internal workflows, but the Founder &amp; Editor-in-Chief reviews all published articles before publication.
            </p>
          </div>
          <div className="border border-line bg-card p-7">
            <h2 className="text-xl font-bold tracking-[-0.025em]">How content is handled</h2>
            <p className="mt-3 leading-relaxed text-ink-2">
              Topics are chosen for practical usefulness to Nigerian readers. Where relevant, we prioritise verifiable sources such as the CBN, NBS, EFInA, NDIC and primary documentation. The site does not invent statistics, fees, policies, or expertise.
            </p>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] font-medium">
              <Link prefetch={false} href="/editorial-policy/" className="link">Editorial policy</Link>
              <Link prefetch={false} href="/fact-checking-policy/" className="link">Fact-checking policy</Link>
              <Link prefetch={false} href="/disclaimer/" className="link">Disclaimer</Link>
            </p>
          </div>
        </section>

      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ProfilePage",
              url: absUrl("/authors/"),
              mainEntity: { "@id": absUrl("/#organization") },
              about: [{ "@id": absUrl("/authors/#founder-editor") }, { "@id": absUrl("/authors/#editorial-desk") }, { "@id": absUrl("/authors/#research-desk") }],
            },
            {
              "@type": "Person",
              "@id": absUrl("/authors/#founder-editor"),
              name: a.name,
              jobTitle: a.role,
              description: a.bio,
              url: absUrl(a.url),
              image: absUrl(a.image!),
              worksFor: { "@id": absUrl("/#organization") },
              knowsAbout: a.expertise,
              sameAs: a.sameAs,
            },
            ...desks.map((desk) => ({
              "@type": "Organization",
              "@id": absUrl(desk.url),
              name: desk.name,
              url: absUrl(desk.url),
              description: desk.bio,
              logo: desk.image ? absUrl(desk.image) : undefined,
              image: desk.image ? absUrl(desk.image) : undefined,
              parentOrganization: { "@id": absUrl("/#organization") },
              knowsAbout: desk.expertise,
            })),
          ],
        }}
      />
    </>
  );
}
