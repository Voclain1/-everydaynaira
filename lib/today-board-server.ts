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
 * stays and its stale date flags it for a person.
 *
 * Every other figure updates itself too, from free sources, hourly:
 * - Treasury bill: FMDA's post-auction analysis (WordPress REST,
 *   citing CBN/DMO results) — newest 364-day stop rate + auction date.
 * - Cooking gas: the LPG depot median (petroleumprice.ng figures
 *   republished hourly) refreshes the card daily; the retail range
 *   readers pay is the scan-verified range in lib/hub.ts, shown beside
 *   it, because no free daily national retail feed exists.
 * - Train fares: counted down daily from the NRC discount end date,
 *   confirmed against the NRC announcement page; flips to "ended"
 *   on its own after expiry.
 * - Minimum wage: the figure in law, re-checked hourly against news
 *   headlines for an enacted change; a reported new law never
 *   auto-publishes — the twice-daily scans verify and update it the
 *   same day (see docs/TODAY-BOARD.md).
 * A failed or implausible fetch keeps the last verified figure with
 * its date; the scans then update it the same day, not just flag it.
 */

const CBN_RATES_URL = "https://www.cbn.gov.ng/rates/ExchRateByCurrency.html";
// The rates page loads its table by script, so the HTML carries no
// rows; this is the CBN's own JSON feed behind that table.
const CBN_NFEM_API_URL = "https://www.cbn.gov.ng/api/GetAllNFEM_RatesGRAPH";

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

/**
 * Parse the newest row of the CBN NFEM JSON feed. Rows carry
 * ratedate "December-24-2026", closingrate, highestrate, lowestrate
 * and weightedAvgRate — the closing rate is the board figure, never
 * the weighted average some headlines mislabel as the close.
 */
export function parseCbnNfemApi(json: string): OfficialDollar | null {
  let rows: unknown;
  try {
    rows = JSON.parse(json);
  } catch {
    return null;
  }
  if (!Array.isArray(rows) || rows.length === 0) return null;

  let best: OfficialDollar | null = null;
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const r = row as Record<string, unknown>;
    const date = /^([A-Za-z]+)-(\d{1,2})-(\d{4})$/.exec(String(r.ratedate ?? ""));
    if (!date) continue;
    const month = MONTH_INDEX[date[1].toLowerCase()];
    if (!month) continue;
    const asOf = `${date[3]}-${month}-${date[2].padStart(2, "0")}`;
    const closing = Number(r.closingrate);
    const highest = Number(r.highestrate);
    const lowest = Number(r.lowestrate);
    if (![closing, highest, lowest].every((n) => Number.isFinite(n))) continue;
    if (closing < 500 || closing > 5000) continue;
    if (lowest > highest || closing < lowest || closing > highest) continue;
    if (!best || asOf > best.asOf) best = { rate: closing, asOf };
  }
  return best;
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
  const headers = { "user-agent": "EverydayNaira Today Board (everydaynaira.com)" };
  try {
    // One CBN fetch an hour at most; readers never wait on CBN.
    const res = await fetch(CBN_NFEM_API_URL, {
      next: { revalidate: 3600 },
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const parsed = parseCbnNfemApi(await res.text());
      if (parsed) return parsed;
    }
  } catch {
    // fall through to the page parse
  }
  try {
    const res = await fetch(CBN_RATES_URL, {
      next: { revalidate: 3600 },
      headers,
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

const FMDA_SEARCH_URL =
  "https://fmda.com.ng/wp-json/wp/v2/search?search=" +
  encodeURIComponent("Treasury Bills Post Auction Analysis") +
  "&per_page=5&_fields=id,title,url";

export type TreasuryBill = { rate: number; asOf: string; url: string };

const MONTHS_LONG: Record<string, string> = {
  january: "01", february: "02", march: "03", april: "04", may: "05",
  june: "06", july: "07", august: "08", september: "09", october: "10",
  november: "11", december: "12",
};

function longDateToIso(day: string, month: string, year: string): string | null {
  const m = MONTHS_LONG[month.toLowerCase()];
  return m ? `${year}-${m}-${day.padStart(2, "0")}` : null;
}

/**
 * Parse the 364-day stop rate out of an FMDA post-auction analysis.
 * The text carries lines like "The 364-day stop rate declined by 13
 * basis points to 17.72%" or "...91-day, 182-day and 364-day rates
 * increasing ... to 16.29%, 16.35% and 16.99%, respectively".
 */
export function parseFmdaTbill(title: string, html: string): TreasuryBill | null {
  const dateMatch =
    /(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})/i.exec(
      title,
    );
  if (!dateMatch) return null;
  const asOf = longDateToIso(dateMatch[1], dateMatch[2], dateMatch[3]);
  if (!asOf) return null;

  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ");
  const direct =
    /364-day stop rate[^.]{0,80}?to\s+(\d{1,2}\.\d{1,2})%/i.exec(text) ??
    /364-day rate[^.]{0,80}?(\d{1,2}\.\d{1,2})%/i.exec(text);
  const triple =
    /91-day, 182-day and 364-day[^.]{0,120}?to\s+[\d.]+%,\s*[\d.]+%\s+and\s+(\d{1,2}\.\d{1,2})%/i.exec(
      text,
    );
  const rate = Number((direct ?? triple)?.[1]);
  if (!Number.isFinite(rate) || rate < 1 || rate > 40) return null;
  return { rate, asOf, url: "" };
}

async function fetchTreasuryBill(): Promise<TreasuryBill | null> {
  try {
    const search = await fetch(FMDA_SEARCH_URL, {
      next: { revalidate: 3600 },
      headers: { "user-agent": "EverydayNaira Today Board (everydaynaira.com)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!search.ok) return null;
    const hits = (await search.json()) as Array<{
      id: number; title: string; url: string;
    }>;
    if (!Array.isArray(hits) || hits.length === 0) return null;
    // Newest auction first: pick the hit with the latest date in title.
    let best: TreasuryBill | null = null;
    for (const hit of hits.slice(0, 3)) {
      const post = await fetch(
        `https://fmda.com.ng/wp-json/wp/v2/posts/${hit.id}?_fields=title,content,link`,
        {
          next: { revalidate: 3600 },
          headers: { "user-agent": "EverydayNaira Today Board (everydaynaira.com)" },
          signal: AbortSignal.timeout(8000),
        },
      );
      if (!post.ok) continue;
      const data = (await post.json()) as {
        title?: { rendered?: string };
        content?: { rendered?: string };
        link?: string;
      };
      const parsed = parseFmdaTbill(
        data.title?.rendered ?? hit.title,
        data.content?.rendered ?? "",
      );
      if (parsed && (!best || parsed.asOf > best.asOf)) {
        best = { ...parsed, url: data.link ?? hit.url };
      }
    }
    return best;
  } catch {
    return null;
  }
}

const GAS_DEPOT_URL = "https://awajis.com/fuel-price-in-nigeria-today/";

export type CookingGasDepot = { median: number; asOf: string };

/**
 * Parse the LPG depot median + update date from the hourly depot
 * table (petroleumprice.ng figures). Depot = what marketers pay to
 * load; households pay more at retail, and the card says so.
 */
export function parseGasDepot(html: string, today: string): CookingGasDepot | null {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ");
  const updated =
    /Updated\s+(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})/i.exec(text);
  const median =
    /₦\s*([\d,]+)\s*Cooking Gas \(LPG\)\s*·\s*median depot/i.exec(text);
  if (!updated || !median) return null;
  const monthShort: Record<string, string> = {
    jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
    jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
  };
  const m = monthShort[updated[2].toLowerCase()];
  if (!m) return null;
  const asOf = `${updated[3]}-${m}-${updated[1].padStart(2, "0")}`;
  // Must be today's or yesterday's table, never an old cached page.
  if (asOf > today || asOf < addDays(today, -1)) return null;
  const value = Number(median[1].replace(/,/g, ""));
  if (!Number.isFinite(value) || value < 400 || value > 3000) return null;
  return { median: value, asOf };
}

async function fetchCookingGasDepot(today: string): Promise<CookingGasDepot | null> {
  try {
    const res = await fetch(GAS_DEPOT_URL, {
      next: { revalidate: 3600 },
      headers: { "user-agent": "EverydayNaira Today Board (everydaynaira.com)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return parseGasDepot(await res.text(), today);
  } catch {
    return null;
  }
}

const NRC_DISCOUNT_URL =
  "https://nrc.gov.ng/2026/12/12/nrc-announces-50-discount-on-yuletide-train-ride-from-december-17-to-january-18/";
const TRAIN_DISCOUNT_END = "2027-01-18";

/** Whole days from today to the discount end date (Lagos dates). */
export function daysUntil(today: string, end: string): number {
  const ms =
    new Date(`${end}T12:00:00Z`).getTime() -
    new Date(`${today}T12:00:00Z`).getTime();
  return Math.round(ms / 86400_000);
}

async function fetchTrainConfirmed(): Promise<boolean> {
  try {
    const res = await fetch(NRC_DISCOUNT_URL, {
      next: { revalidate: 3600 },
      headers: { "user-agent": "EverydayNaira Today Board (everydaynaira.com)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return false;
    const text = (await res.text()).replace(/<[^>]+>/g, " ");
    return /50\s*%/.test(text) && /january\s+18/i.test(text);
  } catch {
    return false;
  }
}

const WAGE_NEWS_URL =
  "https://news.google.com/rss/search?q=" +
  encodeURIComponent(
    '"minimum wage" Nigeria signed OR approved OR "new wage" when:7d',
  ) +
  "&hl=en-NG&gl=NG&ceid=NG:en";

/**
 * True when headlines show no enacted wage change (only demands,
 * talks or unverified claims). A headline announcing a signed new
 * wage returns false so the card keeps its verified figure and the
 * next scan verifies and updates it the same day — a headline alone
 * never changes the figure readers see.
 */
export function wageHeadlinesCalm(rss: string): boolean {
  const titles = [...rss.matchAll(/<title>([^<]+)<\/title>/gi)].map((x) => x[1]);
  return !titles.some(
    (t) =>
      /(signs?|signed|assent|enacted|approves? new|new minimum wage of)/i.test(t) &&
      /(₦|NGN|naira)\s?[\d,]{5,}/i.test(t) &&
      !/70,?000/.test(t),
  );
}

async function fetchWageCalm(): Promise<boolean> {
  try {
    const res = await fetch(WAGE_NEWS_URL, {
      next: { revalidate: 3600 },
      headers: { "user-agent": "EverydayNaira Today Board (everydaynaira.com)" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return false;
    return wageHeadlinesCalm(await res.text());
  } catch {
    return false;
  }
}

export type TodayBoardPayload = {
  /** Lagos date the board figures were last checked (hourly, by the
   * auto-fetchers, and twice a day by the news scans). */
  checkedAt: string;
  /** "live" when the official dollar came from CBN just now. */
  official: "live" | "fallback";
  /** "live" when the coinpay parallel sample passed every guard. */
  parallel: "live" | "fallback";
  /** Per-figure freshness: "live" = refreshed itself this hour. */
  statuses: Record<string, "live" | "fallback">;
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
    // Holiday gaps can push the latest close past asOf+4 while it is
    // still the newest CBN has published; never stale-date it into
    // the past on the day we verified it.
    officialItem.staleAfter =
      addDays(live.asOf, 4) > today ? addDays(live.asOf, 4) : addDays(today, 1);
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

  const statuses: Record<string, "live" | "fallback"> = {
    "dollar-official": official,
    "dollar-parallel": parallel,
  };

  // Treasury bill: newest FMDA post-auction analysis (CBN/DMO results).
  const tbillItem = items.find((x) => x.id === "treasury-bill");
  statuses["treasury-bill"] = "fallback";
  const liveTbill = await fetchTreasuryBill();
  if (
    tbillItem &&
    liveTbill &&
    liveTbill.asOf >= tbillItem.asOf &&
    liveTbill.asOf <= today
  ) {
    tbillItem.value = `${liveTbill.rate.toFixed(2)}%`;
    tbillItem.asOf = liveTbill.asOf;
    tbillItem.checkedAt = today;
    tbillItem.note = `364-day stop rate, ${boardDate(liveTbill.asOf)} auction`;
    tbillItem.sourceName = "FMDA post-auction analysis (CBN/DMO results)";
    if (liveTbill.url) tbillItem.sourceUrl = liveTbill.url;
    // Auctions run about weekly; allow the next one plus a day for
    // the analysis to land before the card asks for a fresh figure.
    tbillItem.staleAfter = addDays(liveTbill.asOf, 10);
    tbillItem.auto = true;
    statuses["treasury-bill"] = "live";
  }

  // Cooking gas: hourly depot median refreshes the card daily; the
  // retail range beside it is the scan-verified range from lib/hub.ts.
  const gasItem = items.find((x) => x.id === "cooking-gas");
  statuses["cooking-gas"] = "fallback";
  const liveGas = await fetchCookingGasDepot(today);
  if (gasItem && liveGas) {
    const retail = gasItem.value;
    gasItem.note =
      `Depot median ₦${liveGas.median.toLocaleString("en-NG")}/kg, ` +
      `${boardDate(liveGas.asOf)} · retail ${retail.replace("/kg", "")} by place`;
    gasItem.asOf = liveGas.asOf;
    gasItem.checkedAt = today;
    gasItem.sourceName =
      "Depot median from petroleumprice.ng figures; retail range checked in our scans";
    gasItem.sourceUrl = GAS_DEPOT_URL;
    gasItem.staleAfter = addDays(liveGas.asOf, 2);
    gasItem.auto = true;
    statuses["cooking-gas"] = "live";
  }

  // Train fares: daily countdown to the NRC discount end date,
  // confirmed against the NRC announcement; ends itself on expiry.
  const trainItem = items.find((x) => x.id === "train-fares");
  statuses["train-fares"] = "fallback";
  if (trainItem) {
    const left = daysUntil(today, TRAIN_DISCOUNT_END);
    const confirmed = await fetchTrainConfirmed();
    if (left >= 0) {
      trainItem.value = "50% off";
      trainItem.note =
        left === 0
          ? "Five routes · last day today, 18 Jan"
          : `Five routes · ${left} day${left === 1 ? "" : "s"} left, to 18 Jan`;
      trainItem.asOf = today;
      trainItem.checkedAt = today;
      trainItem.staleAfter = TRAIN_DISCOUNT_END;
    } else {
      trainItem.value = "Ended";
      trainItem.note = "50% discount ended 18 Jan · full fares apply";
      trainItem.asOf = TRAIN_DISCOUNT_END;
      trainItem.checkedAt = today;
      // The scans replace this card with the next fare figure; until
      // then it stays truthful instead of flagging as stale.
      trainItem.staleAfter = addDays(today, 7);
    }
    trainItem.auto = true;
    if (confirmed) statuses["train-fares"] = "live";
  }

  // Minimum wage: figure in law, re-checked hourly for an enacted
  // change. Calm headlines keep it current with today's check date.
  const wageItem = items.find((x) => x.id === "minimum-wage");
  statuses["minimum-wage"] = "fallback";
  if (wageItem && (await fetchWageCalm())) {
    wageItem.note = `In law · checked ${boardDate(today)}, no new wage law`;
    wageItem.checkedAt = today;
    wageItem.staleAfter = addDays(today, 2);
    wageItem.auto = true;
    statuses["minimum-wage"] = "live";
  }

  const anyLive = Object.values(statuses).some((s) => s === "live");
  return {
    checkedAt: anyLive ? today : TODAY_BOARD_CHECKED,
    official,
    parallel,
    statuses,
    items,
  };
}
