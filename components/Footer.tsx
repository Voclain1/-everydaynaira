import Link from "next/link";
import { Logo } from "./Logo";
import { CookieSettingsButton } from "./CookieConsent";
import { PushToggle } from "./PushToggle";
import { SocialLinks } from "./SocialLinks";
import { TOPICS } from "@/lib/topics";

const TRUST = [
  { href: "/about-everydaynaira/", label: "About" },
  { href: "/authors/", label: "Authors" },
  { href: "/editorial-policy/", label: "Editorial policy" },
  { href: "/fact-checking-policy/", label: "Fact-checking policy" },
  { href: "/press/", label: "Press and citing us" },
  { href: "/contact/", label: "Contact" },
];
const LEGAL = [
  { href: "/disclaimer/", label: "Disclaimer" },
  { href: "/privacy-policy/", label: "Privacy policy" },
  { href: "/cookie-policy/", label: "Cookie policy" },
  { href: "/terms/", label: "Terms of use" },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs leading-relaxed text-ink-2">
            Practical, sourced money guidance for everyday Nigerians. Educational content only, not personalised financial advice.
          </p>
          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-3">Follow EverydayNaira</p>
            <SocialLinks className="mt-3" />
          </div>
          <div className="mt-6">
            <PushToggle compact />
          </div>
        </div>
        <FooterCol title="Topics" links={TOPICS.map((t) => ({ href: t.hub, label: t.name }))} />
        <FooterCol
          title="Start"
          links={[
            { href: "/start-here/", label: "Start here" },
            { href: "/guides/", label: "All guides" },
            { href: "/tools/", label: "Calculators" },
            { href: "/opportunities/", label: "Opportunities" },
            { href: "/community/", label: "Community" },
            { href: "/help/", label: "Money problem? Start here" },
            { href: "/feed.xml", label: "RSS feed" },
          ]}
        />
        <FooterCol title="EverydayNaira" links={TRUST} />
      </div>
      <div className="border-t border-line">
        <div className="wrap flex flex-col gap-3 pb-32 pt-6 text-sm text-ink-2 md:flex-row md:items-center md:justify-between lg:pb-6">
          <p>© {new Date().getFullYear()} EverydayNaira. Written in Lagos.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL.map((l) => (
              <li key={l.href}>
                <Link prefetch={false} href={l.href} className="inline-block py-1.5 hover:text-ink hover:underline underline-offset-4 lg:py-0">{l.label}</Link>
              </li>
            ))}
            <li>
              <CookieSettingsButton />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="font-semibold">{title}</p>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} prefetch={false} className="inline-block py-1 text-ink-2 hover:text-ink hover:underline underline-offset-4 lg:py-0">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

