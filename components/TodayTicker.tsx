"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { boardDate, boardDisplay } from "@/lib/hub";
import { useTodayBoard } from "@/components/useTodayBoard";

const HIDDEN = ["/", "/today/", "/admin/", "/dashboard/", "/sign-in/", "/sign-up/", "/auth/"];

export function TodayTicker() {
  const pathname = usePathname() ?? "/";
  const { checkedAt, items } = useTodayBoard();
  if (HIDDEN.some((p) => pathname === p || (p !== "/" && pathname.startsWith(p)))) return null;
  const group = (hidden: boolean) => (
    <div className="ticker-group" aria-hidden={hidden || undefined}>
      {items.map((x) => {
        const d = boardDisplay(x);
        return (
          <Link prefetch={false} key={x.id} href={x.href} className="ticker-item" tabIndex={hidden ? -1 : undefined}>
            <span className="t-label">{x.label}</span>
            <span className="t-value">{d.value}</span>
            <span className="t-note">{d.note}</span>
          </Link>
        );
      })}
    </div>
  );
  return (
    <div className="ticker" aria-label={`Today Board ticker, checked ${boardDate(checkedAt)}`}>
      <Link prefetch={false} href="/today/" className="ticker-label">Today</Link>
      <div className="ticker-viewport">
        <div className="ticker-track">{group(false)}{group(true)}</div>
      </div>
    </div>
  );
}
