import { getAllDocPages, getAllPosts, getDocPage, getPost } from "@/lib/content";
import { TOPICS, topicByCategory, topicByHub } from "@/lib/topics";
import { ogImage } from "@/lib/og";

/** Social share images, served at /og/<slug>/ as 1200×630 PNGs. */
export const dynamic = "force-static";
export const dynamicParams = false;

const EXTRA: Record<string, { title: string; kicker: string }> = {
  home: { title: "Money made simpler for everyday Nigerians.", kicker: "Practical Nigerian personal finance" },
  "start-here": { title: "Start here: a clear path through the basics", kicker: "Start here" },
  tools: { title: "Free money calculators for Nigerians", kicker: "Calculators" },
  "budget-calculator": { title: "Budget calculator: plan your salary in naira", kicker: "Calculators" },
  "emergency-fund-calculator": { title: "Emergency fund calculator: size your safety net", kicker: "Calculators" },
  "savings-goal-calculator": { title: "Savings goal calculator: rent, fees and big plans", kicker: "Calculators" },
  "loan-calculator": { title: "Loan calculator: see the true cost in naira", kicker: "Calculators" },
  "paye-calculator": { title: "PAYE calculator: tax and take-home pay in naira", kicker: "Calculators" },
  contact: { title: "Get in touch", kicker: "Contact" },
  press: { title: "Press, citing and reusing our figures", kicker: "Press" },
  today: { title: "Today Board: prices and rates in Nigeria", kicker: "Checked figures" },
  opportunities: { title: "Grants and opportunities in Nigeria", kicker: "Deadlines and scam checks" },
  community: { title: "Ask a money question, share prices", kicker: "Community" },
  compare: { title: "Compare before you pay", kicker: "Compare" },
  help: { title: "Money problem? Start here", kicker: "Help" },
  guides: { title: "All money guides", kicker: "Guides" },
  "bank-dispute-checklist": { title: "Free bank dispute checklist", kicker: "Bank disputes" },
};

export function generateStaticParams() {
  return [
    ...Object.keys(EXTRA),
    ...getAllPosts().map((p) => p.slug),
    ...getAllDocPages().map((p) => p.slug),
    ...TOPICS.map((t) => t.hub.replaceAll("/", "")),
  ].map((slug) => ({ slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (post) return ogImage({ title: post.title, kicker: topicByCategory(post.category).name, motif: post.category, seed: post.slug });
  const topic = topicByHub(slug);
  if (topic) return ogImage({ title: `${topic.name} guides for everyday Nigerians`, kicker: "Topic", motif: topic.category, seed: topic.hub });
  const extra = EXTRA[slug];
  if (extra)
    return ogImage({
      ...extra,
      motif: slug === "loan-calculator" ? "debt" : slug.includes("calculator") || slug === "tools" ? "budgeting" : "hero",
      seed: slug,
    });
  const page = getDocPage(slug);
  return ogImage({ title: page?.title ?? "EverydayNaira", kicker: "EverydayNaira", motif: "hero", seed: slug });
}

