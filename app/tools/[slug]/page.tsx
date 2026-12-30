import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CalculatorEmbed } from "@/components/CalculatorEmbed";
import { JsonLd } from "@/components/JsonLd";
import { ShareButtons } from "@/components/ShareButtons";
import { absUrl, ogFor } from "@/lib/site";

/**
 * Individual indexable pages for each calculator (SEO Sprint A).
 * The /tools/ hub still embeds all five, so old /tools/#<id> anchor
 * links keep working; these pages are the canonical ranking URLs.
 */

type CalculatorPage = {
  name: string;
  title: string;
  description: string;
  h1: string;
  intro: string[];
  howTo: string[];
  example: string;
  faqs: { q: string; a: string }[];
  related: { href: string; label: string }[];
};

const PAGES: Record<string, CalculatorPage> = {
  "budget-calculator": {
    name: "Budget calculator",
    title: "Budget Calculator for Nigerians",
    description:
      "Free budget calculator in naira. Enter your take-home pay, adjust rent, food, transport and savings shares, and see where every naira goes. No sign-up.",
    h1: "Budget calculator: plan your salary in naira",
    intro: [
      "A budget fails when the numbers do not match real life. Rent is yearly, transport fare changes, food prices move, and family needs do not wait for payday. This calculator starts from the money that actually enters your account and shows what each part of your life costs in naira, not just in percentages.",
      "Enter your monthly take-home pay, then move the shares for housing, food, transport, utilities and data, savings, and family and others until the plan looks like your real month. If the shares pass 100%, the calculator tells you plainly — that gap is the problem to solve, not a reason to abandon budgeting.",
      "Use it before payday, not after the money has scattered. A plan you can see is easier to defend when small spending starts to add up.",
    ],
    howTo: [
      "Enter your monthly take-home pay — what lands in your account after deductions, not your gross salary.",
      "Adjust each share to match your real costs. Annual rent still belongs here: divide it by 12.",
      "Check the total. Aim for 100% allocated, with savings treated as a bill you pay yourself first.",
      "Compare the naira amounts with last month's bank statement and correct any share that was a guess.",
    ],
    example:
      "On ₦250,000 take-home pay, the starting shares give ₦75,000 for housing, ₦50,000 for food, ₦25,000 for transport and ₦37,500 for savings. If your real transport is ₦45,000, raise that share and lower another — the calculator shows immediately what must give.",
    faqs: [
      {
        q: "What percentage of my salary should go to rent in Nigeria?",
        a: "There is no safe universal figure. Annual rent divided by 12 often takes 25–40% of take-home pay in big cities. What matters is that the full plan fits your income with something left for savings.",
      },
      {
        q: "Should I budget with gross salary or take-home pay?",
        a: "Always take-home pay. Pension, tax and other deductions never reach your account, so budgeting with gross pay creates a plan that is short before the month starts.",
      },
      {
        q: "What if my shares add up to more than 100%?",
        a: "That means your current costs are bigger than your income. Lower a flexible share, reduce a fixed cost, or increase income — but do not hide the gap by writing smaller numbers than you really spend.",
      },
    ],
    related: [
      { href: "/how-to-create-a-monthly-budget-in-nigeria/", label: "How to create a monthly budget, step by step" },
      { href: "/how-to-budget-150000-to-250000-naira-salary-in-nigeria/", label: "Budgeting a ₦150,000–₦250,000 salary" },
      { href: "/why-50-30-20-does-not-work-on-a-naira-salary/", label: "Why 50/30/20 doesn't work on a naira salary" },
      { href: "/budgeting/", label: "All budgeting guides" },
    ],
  },
  "emergency-fund-calculator": {
    name: "Emergency fund calculator",
    title: "Emergency Fund Calculator for Nigerians",
    description:
      "Free emergency fund calculator in naira. Work out how many months of essential expenses to save, your target amount, and how long it will take. No sign-up.",
    h1: "Emergency fund calculator: how much safety net do you need?",
    intro: [
      "An emergency fund is not savings for a goal. It is the money that keeps rent, food, transport and school fees covered when income stops or a big bill lands without warning. The right size depends on your essential spending and how steady your income is.",
      "Enter what you must spend each month to keep life running — not your full lifestyle, just the essentials. Choose how many months of cover you want, add what you have already saved, and the calculator shows your target and how long your monthly saving will take to reach it.",
      "Start small if you must. One month of essentials already changes a crisis into a problem you can manage. Then build toward three months, and more if your income is irregular.",
    ],
    howTo: [
      "Add up one month of essential expenses: rent share, food, transport, utilities, school fees and loan repayments.",
      "Choose your cover: 1 month as a starter, 3 months as a minimum target, 6 months or more on irregular income.",
      "Enter what you have already saved for emergencies, if anything.",
      "Enter what you can save each month to see how long the target will take — then automate that amount on payday.",
    ],
    example:
      "If your essentials are ₦150,000 a month, a 3-month fund is ₦450,000. Saving ₦25,000 a month from zero reaches it in 18 months. That sounds slow, but after 6 months you already hold ₦150,000 — one full month of breathing space.",
    faqs: [
      {
        q: "How many months of expenses should an emergency fund cover?",
        a: "Three months is a sensible minimum for a steady salary. If your income is irregular, you are self-employed, or you are the only earner, aim for six months or more.",
      },
      {
        q: "Where should I keep emergency money in Nigeria?",
        a: "Somewhere safe and quick to reach: a separate savings account in a licensed bank is the usual choice. Avoid locking emergency money where withdrawal takes days or attracts penalties.",
      },
      {
        q: "Should I build an emergency fund before paying off debt?",
        a: "Build a small starter fund first — around one month of essentials — so the next surprise does not push you back to borrowing. Then attack expensive debt, then finish the fund.",
      },
    ],
    related: [
      { href: "/emergency-fund-nigeria/", label: "What an emergency fund is and how to build one" },
      { href: "/how-to-build-an-emergency-fund-with-irregular-income-in-nigeria/", label: "Emergency fund on irregular income" },
      { href: "/where-to-keep-your-savings-in-nigeria/", label: "Where to keep your savings in Nigeria" },
      { href: "/saving/", label: "All saving guides" },
    ],
  },
  "savings-goal-calculator": {
    name: "Savings goal calculator",
    title: "Savings Goal Calculator for Nigerians",
    description:
      "Free savings goal calculator in naira. Set a target for rent, school fees or any goal, pick a deadline, and see how much to save each month. No sign-up.",
    h1: "Savings goal calculator: save for rent, fees and big plans",
    intro: [
      "Big bills feel impossible when you face them in one month. They become manageable when you divide them by the months you have left. Rent, school fees, a laptop, a wedding, business capital — each one is a target with a deadline.",
      "Enter your goal, what you have already saved, and when you need the money. The calculator shows the exact amount to put aside each month, including a simple interest estimate if your savings earn a return.",
      "If the monthly amount is too big, you have three honest options: start earlier next time, move the deadline, or reduce the goal. Seeing the number early is what gives you those choices.",
    ],
    howTo: [
      "Enter the full cost of the goal — for rent, the full annual amount, not one month of it.",
      "Enter what you have already saved toward it, if anything.",
      "Pick your deadline. Count the real months left, not the months you wish you had.",
      "Choose an interest rate only if your savings truly earn one; when unsure, leave it at 0% and treat any interest as a bonus.",
    ],
    example:
      "A ₦1,000,000 goal in 12 months with nothing saved needs about ₦83,334 a month at 0% interest. Start six months earlier and the same goal needs about ₦55,556 a month. Time is the cheapest contribution you can make.",
    faqs: [
      {
        q: "How much should I save monthly for annual rent?",
        a: "Divide the full rent by the months left until renewal, then add a small buffer for increases. Saving from the month you move in keeps the monthly amount at its smallest.",
      },
      {
        q: "Should I include interest in my savings plan?",
        a: "Only interest you are sure of. Savings account and target-plan rates change, and charges can eat the return. Planning at 0% and treating interest as extra keeps the goal safe.",
      },
      {
        q: "What if I cannot afford the monthly amount?",
        a: "Extend the deadline if you can, split the goal into stages, or reduce the target. Borrowing to meet a savings goal defeats the purpose.",
      },
    ],
    related: [
      { href: "/what-are-sinking-funds-and-how-do-you-use-them-in-nigeria/", label: "Sinking funds explained" },
      { href: "/how-to-save-for-annual-house-rent-in-nigeria/", label: "Save for annual house rent without last-minute debt" },
      { href: "/where-to-keep-short-term-savings-in-nigeria/", label: "Where to keep short-term savings" },
      { href: "/saving/", label: "All saving guides" },
    ],
  },
  "loan-calculator": {
    name: "Loan calculator",
    title: "Loan Calculator for Nigerians: True Cost in Naira",
    description:
      "Free loan calculator in naira. See monthly repayment, total repayment and total interest for flat-rate and reducing-balance loans before you borrow. No sign-up.",
    h1: "Loan calculator: see the true cost before you borrow",
    intro: [
      "A loan is not cheap because the monthly repayment looks small. The true cost is the total you repay, and in Nigeria that depends heavily on the method: flat rate charges interest on the original amount for the whole period, while reducing balance charges interest only on what you still owe.",
      "Enter the loan amount, the interest rate, the repayment period and the method. The calculator shows your monthly repayment, the total repayment and the total interest in naira — the three numbers to compare before you sign anything.",
      "Run every offer through the same amount and period. A lower rate with the wrong method, or heavy fees, can still cost more than a higher rate calculated fairly.",
    ],
    howTo: [
      "Enter the amount you will actually receive, not the headline amount before fees are removed.",
      "Enter the interest rate exactly as quoted, and check whether it is monthly or yearly — loan apps often quote monthly.",
      "Choose flat rate or reducing balance to match the offer. If the lender will not say, calculate both and assume the worse one.",
      "Compare total repayment and total interest across offers, then add any fees the calculator cannot see.",
    ],
    example:
      "On ₦500,000 over 12 months at 30% a year, reducing balance costs far less interest than flat rate at the same 30%, because flat rate keeps charging on the full ₦500,000 even after you have repaid most of it. Switch the method in the calculator and watch the total interest change.",
    faqs: [
      {
        q: "What is the difference between flat rate and reducing balance?",
        a: "Flat rate calculates interest on the original loan amount for the full period. Reducing balance calculates interest on the balance left after each repayment, so the interest charge falls over time. At the same quoted rate, flat rate costs much more.",
      },
      {
        q: "How do I compare two loan offers fairly?",
        a: "Use the same amount and period for both, then compare total repayment including all fees. The offer with the lower total is cheaper, whatever the advertised rate says.",
      },
      {
        q: "Does this calculator include loan fees?",
        a: "No. It shows interest only. Add processing, management and other fees from the offer letter to the total repayment before you decide.",
      },
    ],
    related: [
      { href: "/how-loan-interest-works-in-nigeria/", label: "How loan interest works in Nigeria" },
      { href: "/flat-rate-vs-reducing-balance-loan-interest-in-nigeria/", label: "Flat rate vs reducing balance, with a ₦300,000 example" },
      { href: "/what-apr-means-in-nigeria-loans/", label: "What APR means and why it matters" },
      { href: "/debt/", label: "All debt and loan guides" },
    ],
  },
  "paye-calculator": {
    name: "PAYE calculator",
    title: "PAYE Calculator Nigeria: Tax and Take-Home Pay",
    description:
      "Free PAYE calculator for Nigeria. Enter your monthly gross salary and rent to see your tax slice by slice under the Nigeria Tax Act bands, plus take-home pay. No sign-up.",
    h1: "PAYE calculator: how much tax comes out of your salary?",
    intro: [
      "Your offer letter says one figure and your bank alert says another. PAYE — Pay As You Earn — is the income tax your employer takes from your salary before paying you. Under the Nigeria Tax Act 2025, the first ₦800,000 of your yearly chargeable income is taxed at 0%, then 15%, 18%, 21%, 23% and 25% apply slice by slice. You never pay the top rate on your whole salary.",
      "Enter your monthly gross salary. Add the rent you pay in a year if you want rent relief included: 20% of your rent, up to ₦500,000, comes off your chargeable income when you declare it. The calculator also deducts the 8% employee pension contribution, the same simple assumption our PAYE guide uses, and you can switch it off.",
      "You will see your PAYE a month and a year, your take-home pay, your effective tax rate, and the full slice-by-slice breakdown. Your figures stay on your device — nothing is sent anywhere.",
    ],
    howTo: [
      "Enter your monthly gross salary — the full figure before any deduction, as on your offer letter.",
      "Enter the rent you pay in a whole year, if any. Relief is 20% of that rent, capped at ₦500,000, and you must declare the rent to HR to claim it.",
      "Leave pension on if you contribute to a pension fund; the calculator deducts 8% of gross pay, the minimum employee rate.",
      "Read the breakdown slice by slice, then compare the PAYE figure with your payslip. If they differ, ask HR which deductions they used.",
    ],
    example:
      "On ₦300,000 a month with 8% pension and no rent relief, chargeable income is ₦3,312,000 a year. Tax is ₦330,000 on the 15% slice plus ₦56,160 on the 18% slice — ₦386,160 a year, or ₦32,180 a month. Take-home pay after PAYE and pension is ₦243,820. Declare ₦600,000 yearly rent and rent relief of ₦120,000 cuts PAYE to ₦30,380 a month.",
    faqs: [
      {
        q: "How much tax is deducted from a ₦100,000 salary in Nigeria?",
        a: "With 8% pension and no rent relief, about ₦3,800 a month. Chargeable income is ₦1,104,000 a year; the first ₦800,000 is taxed at 0% and the remaining ₦304,000 at 15%.",
      },
      {
        q: "Is the first ₦800,000 of my salary tax-free?",
        a: "The first ₦800,000 of yearly chargeable income — what is left after pension, rent relief and other eligible deductions — is taxed at 0%. It is worked out on chargeable income, not on gross salary alone.",
      },
      {
        q: "How does rent relief reduce my PAYE?",
        a: "Rent relief is 20% of the annual rent you actually pay, up to ₦500,000. It comes off your chargeable income, not straight off your tax bill, and you must declare the rent to your employer to claim it. The old Consolidated Relief Allowance no longer exists.",
      },
      {
        q: "Why is my payslip different from this calculator?",
        a: "Real payroll depends on how your pay is split. Pension is at least 8% of basic salary, housing and transport allowances — not always of full gross pay — and NHF, health insurance or other deductions may also apply. This calculator is an estimate, not tax advice; check the figures with HR.",
      },
    ],
    related: [
      { href: "/paye-in-nigeria-2027-how-much-tax-from-your-salary/", label: "PAYE in Nigeria 2027: how much tax comes out of your salary?" },
      { href: "/rent-relief-new-tax-law-how-to-claim/", label: "Rent relief under the new tax law: how to claim it" },
      { href: "/how-to-budget-150000-to-250000-naira-salary-in-nigeria/", label: "Budgeting a ₦150,000–₦250,000 salary" },
      { href: "/income/", label: "All income guides" },
    ],
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const page = PAGES[slug];
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/tools/${slug}/` },
    ...ogFor(slug, page.name, { path: `/tools/${slug}/`, title: page.title, description: page.description }),
  };
}

export default async function CalculatorPageView({ params }: Params) {
  const { slug } = await params;
  const page = PAGES[slug];
  if (!page) notFound();
  const url = absUrl(`/tools/${slug}/`);
  const others = Object.entries(PAGES).filter(([s]) => s !== slug);

  return (
    <>
      <section className="gridlines border-b border-line">
        <div className="wrap pb-12 pt-8 md:pt-12">
          <Breadcrumbs
            items={[
              { name: "Calculators", href: "/tools/" },
              { name: page.name, href: `/tools/${slug}/` },
            ]}
          />
          <h1 className="display mt-10 max-w-4xl text-[clamp(2.4rem,5.6vw,4.2rem)]">{page.h1}</h1>
          <div className="mt-6 max-w-2xl space-y-4 text-[1.1rem] leading-relaxed text-ink-2">
            {page.intro.map((p) => (
              <p key={p.slice(0, 32)}>{p}</p>
            ))}
          </div>
          <p className="mt-6 text-sm text-ink-2">
            Built by the <Link prefetch={false} href="/authors/#research-desk" className="link font-medium">EverydayNaira Research Desk</Link> · Reviewed by{" "}
            <Link prefetch={false} href="/authors/#founder-editor" className="link font-medium">Benedict Arinze Belolisah</Link>, Founder &amp; Editor-in-Chief
          </p>
          <div className="mt-8">
            <ShareButtons title={page.title} url={url} description={page.description} />
          </div>
        </div>
      </section>

      <div className="wrap space-y-12 py-14 md:py-20">
        <CalculatorEmbed id={slug} />

        <section className="max-w-3xl">
          <h2 className="text-2xl font-bold tracking-[-0.025em]">How to use this calculator</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-6 leading-relaxed text-ink-2">
            {page.howTo.map((step) => (
              <li key={step.slice(0, 32)}>{step}</li>
            ))}
          </ol>
          <h2 className="mt-10 text-2xl font-bold tracking-[-0.025em]">A worked example</h2>
          <p className="mt-4 leading-relaxed text-ink-2">{page.example}</p>
        </section>

        <section className="max-w-3xl">
          <h2 className="text-2xl font-bold tracking-[-0.025em]">Common questions</h2>
          <div className="mt-4 space-y-6">
            {page.faqs.map((f) => (
              <div key={f.q}>
                <h3 className="font-bold">{f.q}</h3>
                <p className="mt-1.5 leading-relaxed text-ink-2">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-ink bg-card p-6 sm:p-8">
          <h2 className="text-2xl font-bold tracking-[-0.025em]">Read next</h2>
          <ul className="mt-4 space-y-2">
            {page.related.map((r) => (
              <li key={r.href}>
                <Link prefetch={false} href={r.href} className="link">
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
          <h3 className="mt-8 font-bold">Other calculators</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {others.map(([s, p]) => (
              <li key={s}>
                <Link prefetch={false} href={`/tools/${s}/`} className="flex items-center border border-ink bg-card px-4 py-2.5 font-medium hover:bg-lime hover:text-on-lime">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <aside className="border-t-2 border-ink pt-6">
          <h2 className="font-bold">Disclaimer</h2>
          <p className="mt-2 max-w-[75ch] leading-relaxed text-ink-2">
            This calculator is for educational purposes only. Results are estimates based on the figures you enter and standard calculation
            methods. They do not account for all possible fees, taxes, or individual circumstances. Always verify figures directly with your
            bank, lender, or financial institution before making a decision. EverydayNaira does not offer personalised financial advice.{" "}
            <Link prefetch={false} href="/disclaimer/" className="link">
              Read the full disclaimer
            </Link>
            .
          </p>
        </aside>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              "@id": `${url}#calculator`,
              name: page.name,
              url,
              description: page.description,
              applicationCategory: "FinanceApplication",
              operatingSystem: "Any",
              offers: { "@type": "Offer", price: "0", priceCurrency: "NGN" },
              inLanguage: "en-NG",
              author: { "@type": "Organization", "@id": absUrl("/authors/#research-desk"), name: "EverydayNaira Research Desk", url: absUrl("/authors/#research-desk") },
              editor: { "@type": "Person", "@id": absUrl("/authors/#founder-editor"), name: "Benedict Arinze Belolisah", jobTitle: "Founder & Editor-in-Chief, EverydayNaira" },
              isPartOf: { "@id": absUrl("/#website") },
            },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: page.faqs.map((f) => ({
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

