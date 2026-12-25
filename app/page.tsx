import Link from "next/link";
import type { Metadata } from "next";
import { getAllPosts, getPost, type Post } from "@/lib/content";
import { TOPICS } from "@/lib/topics";
import { Arrow } from "@/components/Arrow";
import { EditionDate } from "@/components/EditionDate";
import { PostCard, PostCover } from "@/components/PostCard";
import { PostMeta, postShortDate } from "@/components/PostMeta";
import { NewsletterBand } from "@/components/Newsletter";
import { RecommendedForYou } from "@/components/RecommendedForYou";
import { DailyCheckIn } from "@/components/DailyCheckIn";
import { TodayBoard, OpportunitiesStrip } from "@/components/HubSurfaces";

export const metadata: Metadata = {
  title: { absolute: "EverydayNaira | Money Guides for Nigerians" },
  alternates: { canonical: "/" },
};

const TOOLS = [
  { id: "budget-calculator", name: "Budget calculator", body: "Enter your income and see a suggested monthly breakdown based on your real expenses." },
  { id: "emergency-fund-calculator", name: "Emergency fund calculator", body: "Find out exactly how much you need to build a proper safety net for your situation." },
  { id: "savings-goal-calculator", name: "Savings goal calculator", body: "Set a goal, pick a timeline, and see how much to save each month to get there." },
  { id: "loan-calculator", name: "Loan calculator", body: "See the true cost of a loan before you sign: monthly repayment, total interest, and method." },
  { id: "paye-calculator", name: "PAYE calculator", body: "See how much tax comes out of your salary and what you take home, with rent relief included." },
];

const BEGINNER = [
  "emergency-fund-nigeria",
  "how-to-create-a-monthly-budget-in-nigeria",
  "bank-charges-in-nigeria-explained",
  "how-loan-interest-works-in-nigeria",
  "online-scams-in-nigeria",
];

const LEAD_SLUG = "bank-transfer-failed-but-debited-in-nigeria";

const TOP_STORIES = [
  "atm-debited-but-no-cash-dispensed-in-nigeria",
  "how-to-budget-150000-to-250000-naira-salary-in-nigeria",
  "what-to-do-after-sending-money-to-an-online-scammer-in-nigeria",
];

const DONT_MISS = [
  "how-to-identify-fake-bank-customer-service-numbers-in-nigeria",
  "what-to-do-after-an-unauthorized-debit-in-nigeria",
  "how-to-report-loan-app-harassment-in-nigeria",
  "online-scams-in-nigeria",
];

// WSJ order: the most urgent / most-read sections first, then the rest.
const SECTION_ORDER = ["banking", "budgeting", "savings", "money-safety", "debt", "income"];

function HeadlineRow({ post }: { post: Post }) {
  return (
    <Link href={`/${post.slug}/`} prefetch={false} className="group grid grid-cols-[6rem_1fr] gap-3 border-t border-line py-4 first:border-t-0 first:pt-0 active:bg-paper-2/60 sm:grid-cols-[9rem_1fr] sm:gap-4 sm:py-5">
      <PostCover post={post} sizes="(min-width: 640px) 144px, 96px" className="aspect-[16/10] rounded-lg border border-line" />
      <div className="min-w-0">
        <PostMeta post={post} />
        <h3 className="list-title mt-2 group-hover:underline decoration-lime-deep decoration-2 underline-offset-4">
          {post.title}
        </h3>
        <p className="mt-2 hidden text-[0.95rem] leading-relaxed text-ink-2 min-[26rem]:line-clamp-2">{post.tagline || post.description}</p>
      </div>
    </Link>
  );
}

function SectionHeading({ kicker, title, href, linkLabel }: { kicker: string; title: string; href: string; linkLabel: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-t-2 border-ink pt-5">
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-2">{kicker}</p>
        <h2 className="display mt-2 text-[clamp(1.55rem,6vw,2.6rem)] leading-[1.05]">{title}</h2>
      </div>
      <Link href={href} prefetch={false} className="btn btn-ghost shrink-0 !px-3.5 !py-2.5 text-sm sm:!px-5">
        {linkLabel} <Arrow />
      </Link>
    </div>
  );
}

export default function Home() {
  const posts = getAllPosts();
  const byUpdated = [...posts].sort((a, b) => +new Date(b.updated) - +new Date(a.updated));
  const lead = getPost(LEAD_SLUG) ?? byUpdated[0];
  const topStories = TOP_STORIES.map((s) => getPost(s)!).filter(Boolean);
  const dontMiss = DONT_MISS.map((s) => getPost(s)!).filter(Boolean);
  const latest = byUpdated.slice(0, 8);
  const beginner = BEGINNER.map((s) => getPost(s)!).filter(Boolean);
  const today = new Date().toLocaleDateString("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });

  return (
    <>
      {/* ---------- Edition bar ---------- */}
      <section className="border-b border-line">
        <div className="wrap flex flex-col items-start gap-1 py-3 text-sm text-ink-2 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          <p>
            <EditionDate fallback={today} />
            <span className="text-ink-3"> — </span>
            Lagos, Nigeria
          </p>
          <p className="font-mono text-xs sm:text-[0.8rem]">
            {TOPICS.length} sections
            <span className="hidden sm:inline">
              {" "}<span className="text-ink-3">·</span> {TOOLS.length} calculators <span className="text-ink-3">·</span> Updated{" "}
              {postShortDate(byUpdated[0]?.updated ?? lead.updated)}
            </span>
          </p>
        </div>
      </section>

      <TodayBoard />
      {/* ---------- Topic rail: one-thumb section navigation ---------- */}
      <nav aria-label="Sections" className="border-b border-line bg-paper-2/50">
        <div className="wrap">
          <ul className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 py-3 sm:mx-0 sm:flex-wrap sm:px-0">
            {SECTION_ORDER.map((category) => {
              const topic = TOPICS.find((t) => t.category === category)!;
              return (
                <li key={category} className="snap-start">
                  <Link
                    href={topic.hub}
                    prefetch={false}
                    className="flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold transition-colors hover:border-ink hover:bg-lime-wash active:bg-lime active:text-on-lime"
                  >
                    <span className="marker" aria-hidden />
                    {topic.name}
                  </Link>
                </li>
              );
            })}
            <li className="snap-start">
              <Link
                href="/tools/"
                prefetch={false}
                className="flex min-h-11 items-center whitespace-nowrap rounded-full border border-ink bg-lime px-4 py-2 text-sm font-semibold text-on-lime transition-colors hover:bg-panel hover:text-lime"
              >
                Calculators
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* ---------- Front page: lead + top stories ---------- */}
      <section className="border-b border-line">
        <div className="wrap grid gap-8 py-8 sm:py-10 md:py-14 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
          <article className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-2">Top story — Banking</p>
            <Link prefetch={false} href={`/${lead.slug}/`} className="group block">
              <PostCover post={lead} aspect={16 / 9} className="mt-4 aspect-[16/9] overflow-hidden rounded-xl border border-ink" priority />
              <h1 className="display mt-5 text-[clamp(1.85rem,7.5vw,3.6rem)] leading-[1.05] group-hover:underline decoration-lime-deep decoration-[3px] underline-offset-[6px]">
                {lead.title}
              </h1>
              <p className="mt-4 max-w-prose text-base leading-relaxed text-ink-2 sm:text-lg">{lead.tagline || lead.description}</p>
            </Link>
            <div className="mt-5">
              <PostMeta post={lead} />
            </div>
          </article>

          <aside aria-label="Top stories" className="min-w-0">
            <p className="border-t-2 border-ink pt-5 text-xs font-bold uppercase tracking-[0.18em]">Top stories</p>
            <div className="mt-2">
              {topStories.map((p) => (
                <HeadlineRow key={p.slug} post={p} />
              ))}
            </div>
            <Link prefetch={false} href="/start-here/" className="btn btn-primary mt-6 w-full justify-center">
              Where do I start? <Arrow />
            </Link>
          </aside>
        </div>
      </section>

      {/* ---------- Don't miss: attention / urgent ---------- */}
      <section className="border-b border-line bg-paper-2/60">
        <div className="wrap py-10 md:py-16">
          <SectionHeading kicker="Attention" title="Don't miss" href="/money-safety/" linkLabel="All money safety" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4">
            {dontMiss.map((p) => (
              <article key={p.slug} className="min-w-0 border-t border-line pt-6 first:border-t-0 first:pt-0 sm:border-t-0 sm:pt-0">
                <Link href={`/${p.slug}/`} prefetch={false} className="group block" aria-label={p.title}>
                  <PostCover post={p} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/10] overflow-hidden rounded-lg border border-line" />
                </Link>
                <div className="mt-4">
                  <PostMeta post={p} />
                </div>
                <Link href={`/${p.slug}/`} prefetch={false} className="group block">
                  <h3 className="list-title mt-2.5 group-hover:underline decoration-lime-deep decoration-2 underline-offset-4">
                    {p.title}
                  </h3>
                </Link>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-2 sm:text-[0.95rem]">{p.tagline || p.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Latest: freshness first ---------- */}
      <section className="border-b border-line">
        <div className="wrap py-10 md:py-16">
          <SectionHeading kicker="Freshness" title="Latest" href="/guides/" linkLabel="Browse all guides" />
          <div className="mt-8 grid gap-x-12 lg:grid-cols-2">
            {latest.map((p) => (
              <HeadlineRow key={p.slug} post={p} />
            ))}
          </div>
          <p className="mt-6 text-sm text-ink-2">
            Ordered by last update, not just first publication — so a guide that was corrected or refreshed this week
            reads as fresh, even if it was first written in April.
          </p>
        </div>
      </section>

      <OpportunitiesStrip />
      <section className="border-b border-line"><div className="wrap flex flex-wrap items-center justify-between gap-4 py-8">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-2">Community</p>
        <h2 className="display mt-1 text-[clamp(1.5rem,3vw,2.1rem)]">Ask a money question. Share what things cost.</h2>
        <p className="mt-1 text-ink-2">Clear answers and real prices from people near you, checked before they show.</p></div>
        <Link prefetch={false} href="/community/" className="btn btn-primary !py-2.5 text-sm">Join in</Link>
      </div></section>
      <section className="border-b border-line bg-paper-2/60"><div className="wrap py-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-2">Near you · For your stage</p>
        <h2 className="display mt-2 text-[clamp(1.6rem,3.4vw,2.4rem)]">Money by state. Money by life stage.</h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-ink-2">Rent, transport, food, fees and deadlines — checked, plain and linked to the right guides and calculators.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {[["Lagos","/states/lagos/"],["Abuja","/states/abuja/"],["Rivers","/states/rivers/"],["Kano","/states/kano/"],["Student","/life/student/"],["NYSC","/life/nysc/"],["Trader","/life/trader/"],["Parent","/life/parent/"]].map(([label,href]) => (
            <Link key={href} prefetch={false} href={href} className="flex min-h-11 items-center rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold hover:border-ink">{label}</Link>
          ))}
        </div>
      </div></section>
      <DailyCheckIn variant="compact" />

      <RecommendedForYou />

      {/* ---------- Sections by category ---------- */}
      {SECTION_ORDER.map((category) => {
        const topic = TOPICS.find((t) => t.category === category)!;
        const inCategory = byUpdated.filter((p) => p.category === category);
        const [featured, ...rest] = inCategory.filter((p) => p.slug !== lead.slug);
        if (!featured) return null;
        return (
          <section key={category} className="border-b border-line">
            <div className="wrap py-10 md:py-16">
              <SectionHeading
                kicker="Section"
                title={topic.name}
                href={topic.hub}
                linkLabel={`All ${topic.name.toLowerCase()}`}
              />
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-2">{topic.summary}</p>
              <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
                <Link href={`/${featured.slug}/`} prefetch={false} className="group block overflow-hidden rounded-xl border border-ink bg-card shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgb(0_0_0/0.12)]">
                  <PostCover post={featured} aspect={16 / 9} className="aspect-[16/9] border-b border-ink" />
                  <div className="p-5 sm:p-8">
                    <PostMeta post={featured} showCategory={false} />
                    <h3 className="list-title-featured mt-2 group-hover:underline decoration-lime-deep decoration-[3px] underline-offset-[6px]">
                      {featured.title}
                    </h3>
                    <p className="mt-3 max-w-prose text-base leading-relaxed text-ink-2 sm:mt-4 sm:text-lg">{featured.tagline || featured.description}</p>
                  </div>
                </Link>
                <div>
                  {rest.slice(0, 3).map((p) => (
                    <HeadlineRow key={p.slug} post={p} />
                  ))}
                  <ul className="mt-2 border-t border-line pt-4">
                    {topic.starters.map((s) => (
                      <li key={s.href} className="py-1.5">
                        <Link prefetch={false} href={s.href} className="text-[0.95rem] font-medium hover:bg-lime-wash">
                          {s.label} →
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* ---------- Tools: compact utility strip ---------- */}
      <section className="border-b border-line">
        <div className="wrap py-10 md:py-16">
          <SectionHeading kicker="Tools" title="Calculators that help you plan" href="/tools/" linkLabel="All calculators" />
          <ul className="mt-8 grid border-l border-t border-ink sm:grid-cols-2 lg:grid-cols-5">
            {TOOLS.map((t) => (
              <li key={t.id} className="border-b border-r border-ink">
                <Link prefetch={false} href={`/tools/${t.id}/`} className="group flex h-full flex-col p-6 transition-colors hover:bg-lime hover:text-on-lime">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-ink bg-card font-mono text-lg font-semibold text-ink">₦</span>
                  <h3 className="mt-5 text-lg font-bold tracking-[-0.03em] sm:mt-6 sm:text-xl">{t.name}</h3>
                  <p className="mt-2 leading-relaxed text-ink-2 group-hover:text-ink">{t.body}</p>
                  <span className="mt-auto flex items-center gap-2 pt-6 text-sm font-semibold">
                    Open calculator <Arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink-2">Free, in naira, and private. Your numbers stay on your device.</p>
        </div>
      </section>

      {/* ---------- Start here: relevance for new readers ---------- */}
      <section className="border-b border-line bg-paper-2/60">
        <div className="wrap py-10 md:py-16">
          <SectionHeading kicker="New here?" title="Start with these" href="/start-here/" linkLabel="See the full path" />
          <div className="mt-10">
            {beginner.map((p) => (
              <PostCard key={p.slug} post={p} variant="row" />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Trust ---------- */}
      <section className="border-b border-line">
        <div className="wrap grid gap-8 py-10 md:grid-cols-[1fr_2fr] md:gap-10 md:py-16">
          <h2 className="display text-[clamp(2rem,3.6vw,2.8rem)]">Written to be simple, honest, and useful.</h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              { t: "Official sources first", b: "Fees, rules and figures come from the CBN, NDIC, NIBSS, FIRS and the banks themselves.", href: "/fact-checking-policy/", l: "Fact-checking policy" },
              { t: "Education, not advice", b: "We explain your options clearly. The decision always stays with you.", href: "/disclaimer/", l: "Read the disclaimer" },
              { t: "Reviewed and updated", b: "Every guide is reviewed before publishing and corrected when rules change.", href: "/editorial-policy/", l: "Editorial policy" },
            ].map((x) => (
              <div key={x.t} className="border-t-2 border-ink pt-5">
                <h3 className="text-lg font-semibold tracking-[-0.02em]">{x.t}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{x.b}</p>
                <Link prefetch={false} href={x.href} className="link mt-3 inline-block text-[0.95rem] font-medium">
                  {x.l}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <NewsletterBand />
    </>
  );
}


