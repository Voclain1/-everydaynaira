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
 * The parallel dollar refreshes itself from coinpay's free open data
 * (CC BY 4.0, no key, no subscription): the median of up to 10 public
 * OKX P2P USDT/NGN offers per side, sampled every 30 minutes. That is
 * a P2P/fintech rate, not a cash street quote — cash sellers usually
 * quote a little higher — so the card labels it that way. It is only
 * published when the sample is fresh and sits within ₦40 of the last
 * verified street range in lib/hub.ts; otherwise the verified range
 * stays and its stale date flags it for a person. The other figures
 * are checked by a person in the twice-daily news scans.
 * See docs/TODAY-BOARD.md.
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

const COINPAY_NGN_URL = "https://coinpay.hk/p2p/ngn.md";

export type ParallelDollar = { low: number; high: number; asOf: string };

/**
 * Parse + validate coinpay's USDT/NGN snapshot. The page carries a
 * "Sampled at YYYY-MM-DD HH:MM UTC" line and a table with the median
 * OKX P2P price for buying and for selling USDT. Null if unusable.
 */
export function parseCoinpayParallel(markdown: string, today: string): ParallelDollar | null {
  const sampled = /Sampled at (\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2}) UTC/.exec(markdown);
  if (!sampled) return null;
  const when = new Date(`${sampled[1]}T${sampled[2]}:${sampled[3]}:00Z`);
  if (Number.isNaN(when.getTime())) return null;
  // Freshness: samples land every 30 minutes; allow two hours for the
  // hourly cache, and reject anything future-dated.
  const ageMs = Date.now() - when.getTime();
  if (ageMs < -5 * 60_000 || ageMs > 2 * 3600_000) return null;
  const asOf = lagosToday(when);
  if (asOf > today) return null;

  const median = (side: "Buy" | "Sell"): number | null => {
    const row = new RegExp(
      `\\|\\s*OKX P2P\\s*\\|\\s*${side} USDT\\s*\\|\\s*([\\d,]+(?:\\.\\d+)?)\\s*\\|`,
    ).exec(markdown);
    if (!row) return null;
    const value = Number(row[1].replace(/,/g, ""));
    return Number.isFinite(value) && value >= 800 && value <= 2500 ? value : null;
  };
  const buy = median("Buy");
  const sell = median("Sell");
  if (buy === null || sell === null) return null;
  // A sane P2P book has the two medians close together.
  if (Math.abs(buy - sell) > 60) return null;
  return { low: Math.min(buy, sell), high: Math.max(buy, sell), asOf };
}

async function fetchParallelDollar(today: string): Promise<ParallelDollar | null> {
  try {
    const res = await fetch(COINPAY_NGN_URL, {
      // One fetch an hour at most, as coinpay asks readers to cache.
      next: { revalidate: 3600 },
      headers: { "user-agent": "EverydayNaira Today Board (everydaynaira.com)" },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return parseCoinpayParallel(await res.text(), today);
  } catch {
    return null;
  }
}

/** Distance from a rate to the verified street range in lib/hub.ts. */
export function rangeDistance(rate: number, value: string): number | null {
  const nums = value.match(/[\d,]+(?:\.\d+)?/g)?.map((x) => Number(x.replace(/,/g, "")));
  if (!nums || nums.length === 0 || nums.some((n) => !Number.isFinite(n))) return null;
  const lo = Math.min(...nums);
  const hi = Math.max(...nums);
  if (rate >= lo && rate <= hi) return 0;
  return Math.min(Math.abs(rate - lo), Math.abs(rate - hi));
}

export type TodayBoardPayload = {
  /** Lagos date the board was last checked by a person. */
  checkedAt: string;
  /** "live" when the official dollar came from CBN just now. */
  official: "live" | "fallback";
  /** "live" when the coinpay parallel sample passed every guard. */
  parallel: "live" | "fallback";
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

  const parallelItem = items.find((x) => x.id === "dollar-parallel");
  let parallel: TodayBoardPayload["parallel"] = "fallback";
  const liveParallel = await fetchParallelDollar(today);
  if (parallelItem && liveParallel) {
    const mid = (liveParallel.low + liveParallel.high) / 2;
    const distance = rangeDistance(mid, parallelItem.value);
    // Publish only when the P2P rate sits near the verified street
    // range (cash usually quotes a little higher, hence ₦40 of room).
    // A bigger gap means the markets have split or a figure is wrong —
    // keep the verified range, stale flag intact.
    if (distance !== null && distance <= 40) {
      const whole = (n: number) =>
        `₦${Math.round(n).toLocaleString("en-NG")}`;
      parallelItem.value =
        Math.round(liveParallel.low) === Math.round(liveParallel.high)
          ? whole(liveParallel.low)
          : `${whole(liveParallel.low)}–${whole(liveParallel.high)}`;
      parallelItem.asOf = liveParallel.asOf;
      parallelItem.checkedAt = today;
      parallelItem.note = `P2P/fintech rate, ${boardDate(liveParallel.asOf)} · cash sellers may quote higher`;
      parallelItem.sourceName = "coinpay OKX P2P medians (CC BY 4.0)";
      parallelItem.sourceUrl = "https://coinpay.hk/en/p2p/ngn";
      parallelItem.staleAfter = addDays(liveParallel.asOf, 1);
      parallelItem.auto = true;
      parallel = "live";
    }
  }

  return { checkedAt: TODAY_BOARD_CHECKED, official, parallel, items };
}
