"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TODAY_BOARD } from "@/lib/hub";

const HIDDEN = ["/", "/today/", "/admin/", "/dashboard/", "/sign-in/", "/sign-up/", "/auth/"];

export function TodayTicker() {
  const pathname = usePathname() ?? "/";
  if (HIDDEN.some((p) => pathname === p || (p !== "/" && pathname.startsWith(p)))) return null;
  const group = (hidden: boolean) => (
    <div className="ticker-group" aria-hidden={hidden || undefined}>
      {TODAY_BOARD.map((x) => (
        <Link prefetch={false} key={x.label} href={x.href} className="ticker-item" tabIndex={hidden ? -1 : undefined}>
          <span className="t-label">{x.label}</span>
          <span className="t-value">{x.value}</span>
          <span className="t-note">{x.note}</span>
        </Link>
      ))}
    </div>
  );
  return (
    <div className="ticker" aria-label="Today Board ticker, figures dated 25 December">
      <Link prefetch={false} href="/today/" className="ticker-label">Today</Link>
      <div className="ticker-viewport">
        <div className="ticker-track">{group(false)}{group(true)}</div>
      </div>
    </div>
  );
}
