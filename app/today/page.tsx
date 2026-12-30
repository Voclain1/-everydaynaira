import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TodayBoard } from "@/components/HubSurfaces";
import { boardDate, boardDisplay } from "@/lib/hub";
import { absUrl, ogFor } from "@/lib/site";
import { getTodayBoard } from "@/lib/today-board-server";

const TITLE = "Today Board — prices and rates in Nigeria";
const DESCRIPTION =
  "Dollar, cooking gas, treasury bills, train fares and minimum wage figures for Nigeria, each with its date and source, checked before you pay.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/today/" },
  ...ogFor("today", "Today Board: prices and rates in Nigeria", {
    path: "/today/",
    title: TITLE,
    description: DESCRIPTION,
  }),
};

// Refresh hourly so every auto-updated figure stays current.
export const revalidate = 3600;

export default async function Page() {
  const board = await getTodayBoard();
  return (
    <>
      <div className="wrap pt-6">
        <Breadcrumbs items={[{ name: "Today Board", href: "/today/" }]} />
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": absUrl("/today/#webpage"),
          url: absUrl("/today/"),
          name: TITLE,
          description: DESCRIPTION,
          inLanguage: "en-NG",
          isPartOf: { "@id": absUrl("/#website") },
          dateModified: board.checkedAt,
          mainEntity: {
            "@type": "ItemList",
            name: "Prices and rates checked for the Today Board",
            itemListElement: board.items.map((x, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: x.label,
              url: absUrl(x.href),
            })),
          },
        }}
      />
      <TodayBoard initial={board} />
      <section className="wrap py-10">
        <h1 className="display text-4xl">How to use this board</h1>
        <p className="mt-4 max-w-prose text-ink-2">
          Every figure carries its own date, so you can see at a glance how
          fresh it is. A range means sellers are quoting different prices —
          confirm the final price before you pay. When a figure gets too old
          to trust, its card says we are checking for a fresh one instead of
          passing the old price off as today&apos;s. Every figure here
          updates itself every hour: the official dollar from the Central
          Bank of Nigeria, the parallel rate from public online dollar
          offers (it only shows when it sits close to the street range we
          verified — cash sellers can quote a little higher), the treasury
          bill rate from the latest auction results, cooking gas from the
          daily depot price beside the retail range we checked, train
          fares counted down to the discount end date, and the minimum
          wage re-checked against the news for any new law. We also check
          the whole board by hand twice a day and fix anything that moved
          the same day.
        </p>

        <h2 className="display mt-10 text-2xl">Where each figure comes from</h2>
        <p className="mt-2 text-sm text-ink-2">
          Board last checked {boardDate(board.checkedAt)}. Tap a figure to
          open the full guide.
        </p>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-paper-2/60">
                <th className="px-4 py-3 font-bold">Figure</th>
                <th className="px-4 py-3 font-bold">Latest</th>
                <th className="px-4 py-3 font-bold">Date</th>
                <th className="px-4 py-3 font-bold">Source</th>
              </tr>
            </thead>
            <tbody>
              {board.items.map((x) => {
                const d = boardDisplay(x);
                return (
                  <tr key={x.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3">
                      <Link prefetch={false} href={x.href} className="font-semibold underline-offset-4 hover:underline">
                        {x.label}
                      </Link>
                      <span className="block text-xs text-ink-2">{d.note}</span>
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {d.value}
                      {d.stale ? (
                        <span className="ml-2 rounded-full bg-amber-400/90 px-2 py-0.5 text-[11px] font-bold text-black">
                          checking
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">{boardDate(x.asOf)}</td>
                    <td className="px-4 py-3">
                      {x.sourceUrl.startsWith("/") ? (
                        <Link prefetch={false} href={x.sourceUrl} className="underline-offset-4 hover:underline">
                          {x.sourceName}
                        </Link>
                      ) : (
                        <a href={x.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                          {x.sourceName}
                        </a>
                      )}
                      {x.auto ? (
                        <span className="block text-xs text-ink-2">
                          Updates itself; checked against our verified figure
                        </span>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 max-w-prose text-sm text-ink-2">
          Prices move during the day, and sellers in different places quote
          different prices. Use the board to know roughly where things stand,
          then confirm the exact price with the seller before you pay.
        </p>
        <p className="mt-4 max-w-prose text-sm text-ink-2">
          Writing a story or running a site of your own? You are welcome to
          quote these figures, or put the board on your own page —{" "}
          <Link prefetch={false} href="/press/" className="font-semibold underline-offset-4 hover:underline">
            here is how to credit them
          </Link>
          .
        </p>
      </section>
    </>
  );
}
