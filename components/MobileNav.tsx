"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconGuides, IconHome, IconStart, IconTools } from "./Icons";

/**
 * Mobile bottom dock: the four places readers actually go, within
 * thumb reach, with the current section marked. The header keeps
 * logo, search, Sign in/Sign up (or Dashboard) and the full menu;
 * this dock is navigation only. Hidden on lg+, where the header
 * nav is already visible. Prefetch stays off (Vercel usage, PR #47).
 */
const ITEMS = [
  { href: "/", label: "Home", Icon: IconHome, match: (p: string) => p === "/" },
  { href: "/guides/", label: "Guides", Icon: IconGuides, match: (p: string) => p.startsWith("/guides") },
  { href: "/tools/", label: "Calculators", Icon: IconTools, match: (p: string) => p.startsWith("/tools") },
  { href: "/start-here/", label: "Start here", Icon: IconStart, match: (p: string) => p.startsWith("/start-here") },
];

export function MobileNav() {
  const pathname = usePathname() ?? "/";
  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 rounded-2xl border border-line bg-card/92 shadow-[0_12px_32px_rgb(0_0_0/0.20)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-4">
        {ITEMS.map(({ href, label, Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[3.75rem] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[0.72rem] font-semibold transition-colors ${
                  active ? "text-ink" : "text-ink-2 active:bg-paper-2"
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full ${
                    active ? "bg-lime text-on-lime" : ""
                  }`}
                >
                  <Icon size={19} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
