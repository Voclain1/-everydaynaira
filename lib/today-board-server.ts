import {
  TODAY_BOARD,
  TODAY_BOARD_CHECKED,
  boardDate,
  lagosToday,
  type TodayBoardItem,
} from "@/lib/hub";

/**
 * Server-side Today Board assembly.
 *
 * The official dollar refreshes itself from the Central Bank of
 * Nigeria's published NFEM table (the same closing-rate series the
 * board has always shown). The fetch is cached for an hour, and every
 * value is validated before it is used: a failed fetch, a changed page
 * shape, an implausible rate or an older date all fall back to the
 * last verified figure in lib/hub.ts, with its own date showing.
 * Nothing here ever invents a figure.
 *
 * The other five figures are checked by a person in the twice-daily
 * news scans; their stale dates make the card say "checking" rather
 * than pass an old price off as current. See docs/TODAY-BOARD.md.
 */

const CBN_RATES_URL = "https://www.cbn.gov.ng/rates/ExchRateByCurrency.html";

const MONTH_INDEX: Record<string, string> = {
  january: "01", february: "02", march: "03", april: "04",
  may: "05", june: "06", july: "07", august: "08",
  september: "09", october: "10", november: "11", december: "12",
};

export type OfficialDollar = {
  /** NFEM closing rate, naira per US dollar. */
  rate: number;
  /** Trading day the rate is from, YYYY-MM-DD. */
  asOf: string;
};

/**
 * Parse the newest NFEM row out of the CBN rates page. Rows read:
 * "December-24-2026 1,397.4600 1,401.7000 1,395.5000 1,396.5000 ..."
 * (NFEM rate, highest, lowest, closing, ...). Returns null when the
 * page does not look like that any more.
 */
export function parseCbnNfemClose(html: string): OfficialDollar | null {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ");

  const row =
    /(January|February|March|April|May|June|July|August|September|October|November|December)-(\d{1,2})-(\d{4})\s+([\d,]+\.\d+)\s+([\d,]+\.\d+)\s+([\d,]+\.\d+)\s+([\d,]+\.\d+)/i.exec(
      text,
    );
  if (!row) return null;

  const month = MONTH_INDEX[row[1].toLowerCase()];
  if (!month) return null;
  const asOf = `${row[3]}-${month}-${row[2].padStart(2, "0")}`;

  const num = (s: string) => Number(s.replace(/,/g, ""));
  const highest = num(row[5]);
  const lowest = num(row[6]);
  const closing = num(row[7]);

  // Plausibility guards: a real close sits inside the day's range.
  if (![highest, lowest, closing].every((n) => Number.isFinite(n))) return null;
  if (closing < 500 || closing > 5000) return null;
  if (lowest > highest || closing < lowest || closing > highest) return null;

  return { rate: closing, asOf };
}

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatNaira(rate: number): string {
  return `₦${rate.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

async function fetchOfficialDollar(): Promise<OfficialDollar | null> {
  try {
    const res = await fetch(CBN_RATES_URL, {
      // One CBN fetch an hour at most; readers never wait on CBN.
      next: { revalidate: 3600 },
      headers: { "user-agent": "EverydayNaira Today Board (everydaynaira.com)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return parseCbnNfemClose(await res.text());
  } catch {
    return null;
  }
}

export type TodayBoardPayload = {
  /** Lagos date the board was last checked by a person. */
  checkedAt: string;
  /** "live" when the official dollar came from CBN just now. */
  official: "live" | "fallback";
  items: TodayBoardItem[];
};

export async function getTodayBoard(): Promise<TodayBoardPayload> {
  const today = lagosToday();
  const items = TODAY_BOARD.map((x) => ({ ...x }));
  const officialItem = items.find((x) => x.id === "dollar-official");
  let official: TodayBoardPayload["official"] = "fallback";

  const live = await fetchOfficialDollar();
  if (
    officialItem &&
    live &&
    // Never go backwards, never accept a future-dated row.
    live.asOf >= officialItem.asOf &&
    live.asOf <= today
  ) {
    officialItem.value = formatNaira(live.rate);
    officialItem.asOf = live.asOf;
    officialItem.checkedAt = today;
    officialItem.note =
      live.asOf === today
        ? `NFEM close today, ${boardDate(live.asOf)}`
        : `NFEM close, ${boardDate(live.asOf)} · latest published`;
    // Covers a long weekend; after that the card says "checking"
    // instead of passing an old close off as current.
    officialItem.staleAfter = addDays(live.asOf, 4);
    official = "live";
  }

  return { checkedAt: TODAY_BOARD_CHECKED, official, items };
}
