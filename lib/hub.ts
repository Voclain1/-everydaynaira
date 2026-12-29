import { OPPORTUNITY_DATABASE } from "@/lib/opportunities";

export type TodayBoardItem = {
  id: string;
  label: string;
  value: string;
  note: string;
  href: string;
  /** Date the figure itself is from (YYYY-MM-DD, Africa/Lagos). */
  asOf: string;
  /** Date we last checked this figure (YYYY-MM-DD, Africa/Lagos). */
  checkedAt: string;
  sourceName: string;
  sourceUrl: string;
  /**
   * Last date (YYYY-MM-DD, Africa/Lagos) this figure may be shown as
   * current. After it, the card says we are checking for a fresh figure
   * instead of presenting an old price as today's price.
   */
  staleAfter: string;
  /** True when the value refreshes itself from a free source. */
  auto?: boolean;
};

/** Last day the whole board was checked by a person. */
export const TODAY_BOARD_CHECKED = "2026-12-29";

/**
 * Board figures. The official dollar refreshes itself from the Central
 * Bank of Nigeria and the parallel dollar from coinpay's free open
 * data (see lib/today-board-server.ts); the values below are the last
 * verified figures, used whenever a fetch cannot be trusted. The
 * parallel value below is the cash street range the scans verify, and
 * the live P2P rate must sit near it before it may show. Every figure
 * on the board updates itself hourly from a free source (see
 * lib/today-board-server.ts); the values below are the last verified
 * fallbacks. The twice-daily news scans verify them and update any
 * figure that moved the same day — see docs/TODAY-BOARD.md.
 */
export const TODAY_BOARD: TodayBoardItem[] = [
  {
    id: "dollar-official",
    label: "Dollar — official",
    value: "₦1,396.50",
    note: "NFEM close, 24 Dec · 29 Dec close not yet published by CBN",
    href: "/dollar-rate-nigeria-official-vs-parallel/",
    asOf: "2026-12-24",
    checkedAt: "2026-12-29",
    sourceName: "Central Bank of Nigeria",
    sourceUrl: "https://www.cbn.gov.ng/rates/ExchRateByCurrency.html",
    staleAfter: "2026-12-30",
    auto: true,
  },
  {
    id: "dollar-parallel",
    label: "Dollar — parallel",
    value: "₦1,492–₦1,510",
    note: "Cash quotes vary by seller, 27 Dec · check before you pay",
    href: "/dollar-rate-nigeria-official-vs-parallel/",
    asOf: "2026-12-27",
    checkedAt: "2026-12-27",
    sourceName: "Gatekeepers News parallel-market quotes, 27 Dec",
    sourceUrl:
      "https://gatekeepersnews.com/2026/12/27/daily-market-update-exchange-rates-and-commodity-prices-for-december-27-2026/",
    staleAfter: "2026-12-28",
    auto: true,
  },
  {
    id: "treasury-bill",
    label: "Treasury bill",
    value: "17.72%",
    note: "364-day stop rate, 23 Dec auction",
    href: "/treasury-bills-in-nigeria-explained/",
    asOf: "2026-12-23",
    checkedAt: "2026-12-27",
    sourceName: "CBN auction results reported 25 Dec",
    sourceUrl:
      "https://www.thistimes.com.ng/2026/12/25/cbn-raises-n6-61-trillion-from-treasury-bills-in-december-more-than-triple-novembers-allotment/",
    staleAfter: "2027-01-02",
    auto: true,
  },
  {
    id: "cooking-gas",
    label: "Cooking gas",
    value: "₦1,500–₦2,000/kg",
    note: "Retail reports vary by place, 26 Dec",
    href: "/cooking-gas-price-nigeria/",
    asOf: "2026-12-26",
    checkedAt: "2026-12-27",
    sourceName: "TheCapital and EnergyXchange retail reports, 26 Dec",
    sourceUrl:
      "https://thecapital.ng/christmas-marketers-release-fresh-cooking-gas-prices-nationwide/",
    staleAfter: "2026-12-29",
    auto: true,
  },
  {
    id: "train-fares",
    label: "Train fares",
    value: "50% off",
    note: "Five routes, to 18 Jan 2027",
    href: "/christmas-travel-fares-nigeria-2026/",
    asOf: "2026-12-17",
    checkedAt: "2026-12-27",
    sourceName: "Nigerian Railway Corporation",
    sourceUrl:
      "https://nrc.gov.ng/2026/12/12/nrc-announces-50-discount-on-yuletide-train-ride-from-december-17-to-january-18/",
    staleAfter: "2027-01-18",
    auto: true,
  },
  {
    id: "minimum-wage",
    label: "Minimum wage",
    value: "₦70,000",
    note: "₦250,000 claim still unverified",
    href: "/minimum-wage-nigeria-new-wage-or-demand/",
    asOf: "2026-12-26",
    checkedAt: "2026-12-27",
    sourceName: "EverydayNaira wage check, 26 Dec",
    sourceUrl: "/minimum-wage-nigeria-new-wage-or-demand/",
    staleAfter: "2026-12-29",
    auto: true,
  },
];

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "2026-12-27" -> "27 Dec". Returns the input unchanged if unparsable. */
export function boardDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const month = MONTHS[Number(m[2]) - 1];
  if (!month) return iso;
  return `${Number(m[3])} ${month}`;
}

/** Today's date in Lagos as YYYY-MM-DD. */
export function lagosToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isStale(item: TodayBoardItem, today: string = lagosToday()): boolean {
  return today > item.staleAfter;
}

/**
 * What a card shows. A figure past its stale date is never presented as
 * current: the card says we are checking, and keeps the last figure
 * clearly labelled with its own date.
 */
export function boardDisplay(
  item: TodayBoardItem,
  today: string = lagosToday(),
): { value: string; note: string; stale: boolean } {
  if (!isStale(item, today)) {
    return { value: item.value, note: item.note, stale: false };
  }
  return {
    value: "Checking…",
    note: `Last figure ${item.value} on ${boardDate(item.asOf)} — checking for a fresh one`,
    stale: true,
  };
}

export const OPPORTUNITIES = OPPORTUNITY_DATABASE.slice(0, 4).map((x) => ({
  title: x.title,
  type: x.type,
  status: x.status === "Opens soon" ? "Opens 1 Jan 2027" : x.status,
  amount: x.amount,
  deadline: x.deadlineLabel,
  href: x.href,
  note: x.scamCheck,
}));
