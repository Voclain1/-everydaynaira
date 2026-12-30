import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CopySnippet } from "@/components/CopySnippet";
import { JsonLd } from "@/components/JsonLd";
import { AUTHORS, SITE, absUrl, ogFor } from "@/lib/site";

const TITLE = "Press, citing and reusing EverydayNaira figures";
const DESCRIPTION =
  "How journalists, writers and other sites can quote EverydayNaira figures, credit the Today Board, put the board on their own page, and reach our editor.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/press/" },
  ...ogFor("press", "Press and citing EverydayNaira", {
    path: "/press/",
    title: TITLE,
    description: DESCRIPTION,
  }),
};

/**
 * The copy-and-paste block offered below. The credit line sits outside
 * the board itself, so readers can always see where the figures came
 * from and tap through to check the date.
 */
const EMBED_SNIPPET = `<iframe src="https://www.everydaynaira.com/embed/today-board/" title="EverydayNaira Today Board — Nigeria money figures, checked before you pay" width="100%" height="440" loading="lazy" style="border:0;max-width:960px"></iframe>
<p>Figures from the <a href="https://www.everydaynaira.com/today/">EverydayNaira Today Board</a> — each figure carries its own date and source.</p>`;

const FAQS = [
  {
    q: "Can I quote an EverydayNaira figure in my story or post?",
    a: "Yes. Quote the figure with the date it was checked and credit EverydayNaira with a link to the page you took it from. That date matters: prices move, and your readers deserve to know how fresh the number is.",
  },
  {
    q: "Can I put the Today Board on my own website?",
    a: "Yes, and it is free. Copy the block on this page and paste it where you want the board to show. It keeps itself up to date, and the small credit line under it tells your readers where the figures come from. Please keep that credit line in place.",
  },
  {
    q: "What if a figure looks wrong or out of date?",
    a: "Tell us. Send the figure, the page you saw it on and the source you are going by, through our contact page or by email. We check every credible correction and fix what needs fixing in the open.",
  },
];

export default function Press() {
  const founder = AUTHORS.benedict;
  return (
    <>
      <section className="gridlines border-b border-line">
        <div className="wrap pb-12 pt-8 md:pt-12">
          <Breadcrumbs items={[{ name: "Press and citing us", href: "/press/" }]} />
          <h1 className="display mt-10 text-[clamp(2.8rem,6.4vw,5rem)]">
            Writing about money in Nigeria? Use our figures.
          </h1>
          <p className="mt-6 max-w-2xl text-[1.2rem] leading-relaxed text-ink-2">
            If a number from EverydayNaira helps your readers, quote it. All we
            ask is that you keep the date with the figure and credit us with a
            link, so anyone can check how fresh it is. This page shows you how,
            in plain terms.
          </p>
        </div>
      </section>

      <div className="wrap py-14 md:py-20">
        <section aria-labelledby="about-us" className="max-w-[72ch]">
          <h2 id="about-us" className="display text-3xl">About EverydayNaira, in one paragraph</h2>
          <p className="mt-3 leading-relaxed text-ink-2">
            Need a short description for your piece? You are welcome to use
            this one as it stands:
          </p>
          <blockquote className="mt-5 border-l-4 border-lime bg-card p-6 text-lg leading-relaxed">
            EverydayNaira is an independent Nigerian personal-finance
            publication that explains everyday money decisions in plain
            language — bank charges, the dollar rate, saving, debt, tax and
            the prices people check before they pay. It is led by its Founder
            &amp; Editor-in-Chief, Benedict Arinze Belolisah, who reviews
            everything the publication puts out. Read it at{" "}
            <a href={absUrl("/")} className="link font-medium">everydaynaira.com</a>.
          </blockquote>
          <p className="mt-4 leading-relaxed text-ink-2">
            A shorter credit works too: “Benedict Arinze Belolisah, Founder
            &amp; Editor-in-Chief of EverydayNaira, a plain-English
            personal-finance publication for Nigerians.” Meet the people
            behind the bylines on our{" "}
            <Link prefetch={false} href="/authors/" className="link font-medium">authors page</Link>,
            and read how we work in our{" "}
            <Link prefetch={false} href="/editorial-policy/" className="link font-medium">editorial policy</Link>.
          </p>
        </section>

        <section aria-labelledby="what-to-cite" className="mt-16">
          <h2 id="what-to-cite" className="display text-3xl">What you can cite</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {[
              {
                href: "/today/",
                title: "The Today Board",
                body: "The figures people check before they pay: the official and parallel dollar, the 364-day Treasury bill rate, cooking gas, train fares and the minimum wage. Every figure shows its source and the date it was checked.",
              },
              {
                href: "/opportunities/",
                title: "Grants and opportunities",
                body: "Programmes like NELFUND and the Tony Elumelu Foundation grant, with the amount, the deadline, where to apply and a check for the fake portals that follow every real one.",
              },
              {
                href: "/tools/",
                title: "Free calculators",
                body: "Work out PAYE tax and take-home pay, a monthly budget, a loan's true cost and more — in naira, with the workings shown so your readers can follow them.",
              },
              {
                href: "/guides/",
                title: "Money guides",
                body: "Plain-English answers to the questions Nigerians actually ask: failed transfers, bank charges, loan apps, rent, saving on a salary. Each guide names its sources and its writer.",
              },
            ].map((card) => (
              <article key={card.href} className="border border-line bg-card p-6">
                <h3 className="text-xl font-bold tracking-[-0.025em]">
                  <Link prefetch={false} href={card.href} className="hover:underline underline-offset-4">
                    {card.title}
                  </Link>
                </h3>
                <p className="mt-2 leading-relaxed text-ink-2">{card.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="how-checked" className="mt-16 max-w-[72ch]">
          <h2 id="how-checked" className="display text-3xl">How the Today Board figures are checked</h2>
          <div className="mt-4 space-y-4 leading-relaxed text-ink-2">
            <p>
              A figure is only useful if you know where it came from and when
              it was true, so every card on the board carries both. The
              official dollar comes from the Central Bank of Nigeria’s own
              published close. The parallel rate is shown as a range, because
              cash sellers quote different prices, and it only appears when it
              sits close to the street range we have verified. The Treasury
              bill rate is the stop rate from the latest auction results.
              Cooking gas pairs the daily depot price with the retail range
              we have checked in the market, because the depot price is not
              what you pay at the shop. Train fares and the minimum wage are
              checked against the railway’s announcement and the law as it
              stands.
            </p>
            <p>
              The board refreshes itself every hour, and we also check the
              whole board by hand twice a day and fix anything that moved the
              same day. When a figure gets too old to trust, its card says we
              are checking for a fresh one instead of passing the old price
              off as today’s. We would rather show you a gap than a guess.
            </p>
            <p>
              The same standard runs through everything we publish: official
              sources first, no invented figures, and corrections made in the
              open. You can read the detail in our{" "}
              <Link prefetch={false} href="/fact-checking-policy/" className="link font-medium">
                fact-checking policy
              </Link>
              , and see every figure with its source on the{" "}
              <Link prefetch={false} href="/today/" className="link font-medium">Today Board</Link>{" "}
              itself. We have also started keeping a dated record of the
              board, so past figures can be checked rather than remembered:{" "}
              <a href={absUrl("/api/today-board/history/")} className="link font-medium">
                the board figures we have recorded so far
              </a>
              .
            </p>
          </div>
        </section>

        <section aria-labelledby="how-to-credit" className="mt-16 max-w-[72ch]">
          <h2 id="how-to-credit" className="display text-3xl">How to credit a figure</h2>
          <p className="mt-4 leading-relaxed text-ink-2">
            Keep it simple: the figure, the date, and a link back to the page
            you took it from. For example:
          </p>
          <blockquote className="mt-5 border-l-4 border-lime bg-card p-6 leading-relaxed">
            “The official dollar closed at ₦[figure] on [date], while parallel
            sellers quoted ₦[figure]–₦[figure].” Source:{" "}
            <Link prefetch={false} href="/today/" className="link font-medium">
              EverydayNaira Today Board
            </Link>
            , checked [date].
          </blockquote>
          <p className="mt-4 leading-relaxed text-ink-2">
            Quoting a guide instead? Name the writer or desk on the byline,
            give the date the guide was last updated, and link to the guide.
            If you are quoting {founder.name.split(" ")[0]} directly, his
            title is Founder &amp; Editor-in-Chief of EverydayNaira.
          </p>
        </section>

        <section aria-labelledby="put-board" className="mt-16">
          <h2 id="put-board" className="display text-3xl">Put the Today Board on your own site</h2>
          <p className="mt-4 max-w-[72ch] leading-relaxed text-ink-2">
            If your readers check prices before they pay, the board can live
            on your page too. It is free, it keeps itself up to date, and
            every figure still shows its date and source. This is how it
            looks:
          </p>
          <div className="mt-6 max-w-[960px] border border-line">
            <iframe
              src="/embed/today-board/"
              title="EverydayNaira Today Board — Nigeria money figures, checked before you pay"
              width="100%"
              height="440"
              loading="lazy"
              className="block w-full border-0"
            />
          </div>
          <p className="mt-3 text-sm text-ink-2">
            Figures from the{" "}
            <Link prefetch={false} href="/today/" className="link font-medium">EverydayNaira Today Board</Link>{" "}
            — each figure carries its own date and source.
          </p>
          <p className="mt-8 max-w-[72ch] leading-relaxed text-ink-2">
            To use it, copy this block and paste it into your page where you
            want the board to show. Please keep the credit line under the
            board — it is how your readers know where the figures came from
            and how fresh they are.
          </p>
          <div className="mt-4">
            <CopySnippet text={EMBED_SNIPPET} />
          </div>
          <pre className="mt-4 max-w-[960px] overflow-x-auto border border-line bg-card p-5 text-sm leading-relaxed">
            <code>{EMBED_SNIPPET}</code>
          </pre>
        </section>

        <section aria-labelledby="logo" className="mt-16 max-w-[72ch]">
          <h2 id="logo" className="display text-3xl">Our logo</h2>
          <p className="mt-4 leading-relaxed text-ink-2">
            Writing about us and need the logo? Take the version that suits
            your page — please use it as it is, without stretching it or
            changing its colours.
          </p>
          <ul className="mt-4 space-y-2 font-medium">
            <li>
              <a href={absUrl("/logo.svg")} className="link">EverydayNaira logo for light backgrounds</a>
            </li>
            <li>
              <a href={absUrl("/logo-dark.svg")} className="link">EverydayNaira logo for dark backgrounds</a>
            </li>
            <li>
              <a href={absUrl("/icon-512.png")} className="link">EverydayNaira mark on its own (square image)</a>
            </li>
          </ul>
        </section>

        <section aria-labelledby="talk" className="mt-16 grid gap-6 md:grid-cols-2">
          <div className="border border-line bg-card p-7">
            <h2 id="talk" className="text-xl font-bold tracking-[-0.025em]">Talk to us</h2>
            <p className="mt-3 leading-relaxed text-ink-2">
              Journalists and researchers: email{" "}
              <a href={`mailto:${SITE.email}`} className="link font-medium">{SITE.email}</a>{" "}
              or use the{" "}
              <Link prefetch={false} href="/contact/" className="link font-medium">contact page</Link>{" "}
              and choose “Editorial or media enquiry”. Tell us your publication
              and your deadline, and we will do our best to help in time. We
              aim to reply within three to five business days, and sooner when
              a deadline is tight.
            </p>
            <p className="mt-3 leading-relaxed text-ink-2">
              One honest note: no advertiser pays for coverage here, and we do
              not sell mentions dressed up as editorial. If we are worth
              quoting, it will be because the figures helped your readers.
            </p>
          </div>
          <div className="border border-line bg-card p-7">
            <h2 className="text-xl font-bold tracking-[-0.025em]">Spotted a mistake?</h2>
            <p className="mt-3 leading-relaxed text-ink-2">
              Tell us the figure or claim, the page it is on, and the source
              you are going by. We investigate every credible correction,
              fix what needs fixing, and say so on the page where it matters.
              That is how the board stays worth citing.
            </p>
            <p className="mt-3 leading-relaxed text-ink-2">
              Start on the{" "}
              <Link prefetch={false} href="/contact/" className="link font-medium">contact page</Link>,
              or read how corrections work in our{" "}
              <Link prefetch={false} href="/fact-checking-policy/" className="link font-medium">
                fact-checking policy
              </Link>
              .
            </p>
          </div>
        </section>

        <section aria-labelledby="questions" className="mt-16 max-w-[72ch]">
          <h2 id="questions" className="display text-3xl">Common questions</h2>
          <div className="mt-6 space-y-6">
            {FAQS.map((f) => (
              <div key={f.q} className="border-t border-line pt-5">
                <h3 className="text-lg font-bold tracking-[-0.02em]">{f.q}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": absUrl("/press/#webpage"),
              url: absUrl("/press/"),
              name: TITLE,
              description: DESCRIPTION,
              inLanguage: "en-NG",
              isPartOf: { "@id": absUrl("/#website") },
              about: { "@id": absUrl("/#organization") },
              author: { "@id": absUrl("/authors/#founder-editor") },
              dateModified: "2026-12-30",
            },
            {
              "@type": "FAQPage",
              "@id": absUrl("/press/#faq"),
              mainEntity: FAQS.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />
    </>
  );
}
