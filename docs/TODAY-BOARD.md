# Today Board — keeping the figures accurate

The board (homepage, /today/, and the ticker on inner pages) exists so a
reader can find the latest figures easily and trust them. Voclain's rule
(27–28 Dec 2026): every figure updates itself from a free source — no
subscription, no key — and anything that moved gets updated the same
day. A stale flag on its own is not an update.

Accuracy rules:

- Every figure carries its own date (`asOf`), the day it was last
  checked (`checkedAt`), a named source with a link, and a stale date
  (`staleAfter`) — the last day it may be shown as current.
- Past its stale date, a card shows "Checking…" and keeps the last
  figure clearly labelled with its date. An old price is never
  presented as today's price. That state means a fetcher or a scan
  failed — fix it the same day, do not just extend the date.
- Ranges mean sellers disagree. Never print one parallel-market or
  retail quote as "the" price, and never upgrade a reported figure
  into a confirmed one.
- A fetched value is validated before it shows (fresh date, plausible
  range, close to the last verified figure where that applies). Any
  failure keeps the last verified figure in `lib/hub.ts` with its
  date. Nothing ever invents a figure.

## What updates itself (all six, hourly, free)

All fetchers live in `lib/today-board-server.ts`, served through
`/api/today-board/`, cached for an hour.

| Figure | Free source | How it stays fresh |
| --- | --- | --- |
| Dollar — official | Central Bank of Nigeria NFEM table | New close each trading day; validated inside the day's high/low |
| Dollar — parallel | coinpay open data (CC BY 4.0), OKX P2P USDT/NGN medians every 30 min | Hourly; labelled P2P/fintech rate, only shows within ₦40 of the verified cash street range |
| Treasury bill | FMDA post-auction analysis via its WordPress REST API, citing CBN/DMO results | Newest 364-day stop rate + auction date after each auction (about weekly) |
| Cooking gas | LPG depot median, petroleumprice.ng figures republished hourly | Depot median refreshes daily beside the scan-verified retail range; depot is wholesale, the card says retail is higher by place |
| Train fares | NRC discount announcement + its end date | Counted down daily ("N days left"), confirmed against the NRC page, flips to "Ended" on its own after 18 Jan 2027 |
| Minimum wage | Figure in law, re-checked hourly against news headlines | Calm headlines keep it current with today's check date; a reported new wage law never auto-publishes — the scans verify and update it the same day |

Honest limits, checked deeply 27–28 Dec 2026:

- No free daily national *retail* cooking-gas feed exists. Depot
  (wholesale) tables update hourly/daily; retail figures are monthly
  (NMDPRA factsheet, NBS — NBS price-watch releases have stalled) or
  news market-checks. So the card pairs the daily depot median with
  the retail range the scans verify, and never derives retail from
  depot with a made-up spread.
- The CBN government-securities table loads by script with no plain
  feed found; FMDA's analysis of the same CBN/DMO results is the
  machine-readable route, with FMDA cited. Cross-check big moves
  against a second report in the scans.
- Paid feeds stay out (Voclain, 27 Dec): Monierate, AbokiFX and
  petroleumprice.ng premium are not used. Quidax's ticker terms bar
  reselling market data; Mansa's display terms conflict.

## What the twice-daily scans must do (same day, not flag-only)

Every morning and evening scan ends with a board check against the
live board: each figure changed, unchanged, or wrong/stale. When a
figure moved, its fallback is wrong, or a card says "checking", the
scan updates it **that same day** — board and linked guide together —
in `lib/hub.ts` (value, note, `asOf`, `checkedAt`, source,
`staleAfter`) plus `TODAY_BOARD_CHECKED`, through a small pull
request. Voclain gave standing approval on 28 Dec 2026 for factual
board-only updates inside these source rules so prices never wait;
anything beyond a factual figure (new card, new claim, guide rewrite)
still waits for his word. Report what changed in the scan delivery.

Per-figure scan duties:

- Parallel dollar: verify the cash street range both scans (two dated
  quotes; widen and say so when they conflict) and update the
  fallback the P2P rate is guarded against.
- Cooking gas: verify the retail range whenever the depot median
  moves ₦50/kg or more, and at least weekly; place named in the guide.
- Treasury bill: on auction days, confirm the FMDA figure against a
  second report (Nairametrics/Cordros) before the day ends.
- Train fares: watch NRC announcements for extension, cancellation or
  suspension; after 18 Jan 2027 replace the card with the next fare
  figure instead of leaving "Ended" up.
- Minimum wage: any signed-law headline gets verified against the
  Act/gazette and updated the same day; demands and state-level pay
  above ₦70,000 are not the national figure.
- Official dollar: confirm it moved on trading days; weekends keep
  the last close labelled as the latest published.

## When a card says "checking"

That is a failure to fix, not a resting state: a fetcher broke, a
source went quiet, or a scan missed a move. The next scan either
updates the figure from a dated source the same day or reports plainly
why no trustworthy figure exists yet and what is being done. Do not
extend a stale date just to clear the flag.
