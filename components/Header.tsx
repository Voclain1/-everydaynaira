"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type SetStateAction } from "react";
import { LogoMark, LogoNav } from "./Logo";
import { IconChevronDown, IconClose, IconMenu, IconSearch } from "./Icons";
import dynamic from "next/dynamic";

// Search is rarely used on initial load: split its dialog and search logic out.
const SearchDialog = dynamic(() => import("./SearchDialog").then((m) => m.SearchDialog), { ssr: false });
import { AuthNav, AuthNavMobile } from "./AuthNav";
import { SocialLinks } from "./SocialLinks";
import { TOPICS } from "@/lib/topics";

const NAV = [
  { href: "/guides/", label: "All guides" },
  { href: "/start-here/", label: "Start here" },
  { href: "/compare/", label: "Compare" },
  { href: "/opportunities/", label: "Opportunities" },
  { href: "/community/", label: "Community" },
  { href: "/tools/", label: "Calculators" },
  { href: "/about-everydaynaira/", label: "About" },
];

export function Header() {
  const pathname = usePathname();
  const [menu, setMenu] = useState({ path: pathname, open: false, topics: false });
  const [search, setSearch] = useState(false);
  // Derive the visible menu state from the pathname instead of resetting it
  // synchronously in an effect (avoids an extra client render on navigation).
  const samePage = menu.path === pathname;
  const open = samePage && menu.open;
  const topics = samePage && menu.topics;
  const setOpen = (next: SetStateAction<boolean>) =>
    setMenu((current) => ({
      path: pathname,
      open: typeof next === "function" ? next(current.path === pathname && current.open) : next,
      topics: current.path === pathname && current.topics,
    }));
  const setTopics = (next: SetStateAction<boolean>) =>
    setMenu((current) => ({
      path: pathname,
      open: current.path === pathname && current.open,
      topics: typeof next === "function" ? next(current.path === pathname && current.topics) : next,
    }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === "/" && !(e.target as HTMLElement)?.closest("input,textarea,select")) {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === "Escape") setMenu((current) => ({ ...current, topics: false }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="wrap flex h-[4.5rem] min-w-0 items-center justify-between gap-3 xl:max-w-[88rem] xl:gap-4 2xl:gap-6">
        <Link prefetch={false} href="/" aria-label="EverydayNaira home" className="shrink-0">
          <span className="sm:hidden">
            <LogoMark size={36} />
          </span>
          <span className="hidden sm:block">
            <LogoNav />
          </span>
        </Link>

        <nav aria-label="Main" className="hidden min-w-0 items-center gap-4 whitespace-nowrap text-[0.92rem] xl:flex 2xl:gap-6 2xl:text-[0.98rem]">
          <div className="relative" onMouseLeave={() => setTopics(false)}>
            <button
              type="button"
              aria-expanded={topics}
              aria-controls="topics-menu"
              onClick={() => setTopics((v) => !v)}
              onMouseEnter={() => setTopics(true)}
              className="nav-link flex items-center gap-1.5"
            >
              Topics
              <IconChevronDown className={`transition-transform ${topics ? "rotate-180" : ""}`} />
            </button>
            {topics && (
              <div id="topics-menu" className="absolute left-1/2 top-full w-[34rem] -translate-x-1/2 pt-4">
                <ul className="grid grid-cols-2 border border-ink bg-card p-2 shadow-[6px_6px_0_0_var(--color-panel)]">
                  {TOPICS.map((t) => (
                    <li key={t.hub}>
                      <Link prefetch={false} href={t.hub} className="block p-3.5 hover:bg-lime-wash">
                        <span className="block font-semibold">{t.name}</span>
                        <span className="mt-1 block text-sm leading-snug text-ink-2">{t.summary}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {NAV.map((n) => (
            <Link prefetch={false} key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined} className="nav-link">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Social icons only at 2xl, where the header has room after the
              #83 overflow fix; below that they live in the mobile menu and
              footer so Search and Sign in/Sign up stay uncrowded. */}
          <div className="hidden 2xl:block">
            <SocialLinks />
          </div>
          <button
            type="button"
            onClick={() => setSearch(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-card text-sm text-ink-2 hover:border-ink sm:px-3 2xl:w-auto 2xl:gap-3"
            aria-label="Search guides"
          >
            <IconSearch size={17} />
            <span className="hidden 2xl:inline">Search</span>
            <kbd className="hidden border border-line px-1.5 py-0.5 font-mono text-[0.7rem] text-ink-3 2xl:inline">/</kbd>
          </button>
          <AuthNav />
          <button
            type="button"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <IconClose size={20} /> : <IconMenu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-line bg-paper xl:hidden">
          <nav aria-label="Mobile" className="wrap max-h-[calc(100dvh-4.5rem)] overflow-y-auto pb-28 pt-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-3">Topics</p>
            <ul className="mt-3 grid grid-cols-2 gap-2.5">
              {TOPICS.map((t) => (
                <li key={t.hub}>
                  <Link
                    href={t.hub}
                    prefetch={false}
                    aria-current={pathname === t.hub ? "page" : undefined}
                    className="flex min-h-14 items-center gap-2.5 rounded-xl border border-line bg-card px-3.5 py-3 font-semibold leading-tight active:bg-lime-wash aria-[current=page]:border-ink aria-[current=page]:bg-lime-wash"
                  >
                    <span className="marker" aria-hidden />
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-4 border-t border-line pt-4">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} prefetch={false} aria-current={pathname === n.href ? "page" : undefined} className="flex min-h-12 items-center justify-between py-2.5 text-lg font-semibold">{n.label}<span aria-hidden className="text-ink-3">→</span></Link>
                </li>
              ))}
              <li>
                <Link href="/contact/" prefetch={false} className="flex min-h-12 items-center justify-between py-2.5 text-lg font-semibold">Contact<span aria-hidden className="text-ink-3">→</span></Link>
              </li>
              <AuthNavMobile />
            </ul>
            <Link prefetch={false} href="/#newsletter" className="btn btn-primary mt-6 w-full justify-center">Get weekly money tips</Link>
            <div className="mt-8 border-t border-line pt-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-3">Follow EverydayNaira</p>
              <SocialLinks showLabels className="mt-3" />
            </div>
          </nav>
        </div>
      )}

      {search && <SearchDialog open={search} onClose={() => setSearch(false)} />}
    </header>
  );
}
