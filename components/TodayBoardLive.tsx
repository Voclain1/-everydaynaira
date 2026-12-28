"use client";

import Link from "next/link";
import { boardDate, boardDisplay } from "@/lib/hub";
import { useTodayBoard, type TodayBoardState } from "@/components/useTodayBoard";

/**
 * The compact Today Board (homepage and /today/). Small on purpose so
 * the rest of the page is seen quickly, especially on mobile. Each
 * card carries its figure's own date; a figure past its stale date
 * says we are checking instead of posing as current.
 */
export function TodayBoardLive({ initial }: { initial?: TodayBoardState }) {
  const { checkedAt, items } = useTodayBoard(initial);
  return (
    <section
      aria-label="Today Board"
      className="border-b border-line bg-panel text-panel-ink"
    >
      <div className="wrap py-3 md:py-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-lime">
            Today Board{" "}
            <span className="font-semibold normal-case tracking-normal opacity-70">
              · check before you pay · checked {boardDate(checkedAt)}
            </span>
          </p>
          <Link
            prefetch={false}
            href="/today/"
            className="shrink-0 text-xs font-bold text-lime underline-offset-4 hover:underline"
          >
            Open →
          </Link>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((x) => {
            const d = boardDisplay(x);
            return (
              <Link
                prefetch={false}
                key={x.id}
                href={x.href}
                className="hub-card rounded-xl border border-white/15 bg-white/5 px-2.5 py-2"
              >
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] opacity-70">
                  {x.label}
                  {d.stale ? (
                    <span className="ml-1 rounded-full bg-amber-400/90 px-1.5 py-px text-[9px] font-bold normal-case tracking-normal text-black">
                      checking
                    </span>
                  ) : null}
                </p>
                <p className="display mt-0.5 truncate text-base leading-tight text-lime md:text-lg">
                  {d.value}
                </p>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug opacity-75">
                  {d.note}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
