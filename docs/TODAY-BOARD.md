# Today Board — keeping the figures accurate

The board (homepage, /today/, and the ticker on inner pages) exists so a
reader can find the latest figures easily and trust them. Accuracy rules:

- Every figure carries its own date (`asOf`), the day we last checked it
  (`checkedAt`), a named source with a link, and a stale date
  (`staleAfter`) — the last day it may be shown as current.
- Past its stale date, a card shows "Checking…" and keeps the last figure
  clearly labelled with its date. An old price is never presented as
  today's price.
- Ranges mean sellers disagree. Never print one parallel-market or
  retail quote as "the" price, and never upgrade a reported figure into
  a confirmed one.

## What updates itself

The official dollar refreshes itself from the Central Bank of Nigeria's
published NFEM table (`lib/today-board-server.ts`, served to the board
and ticker through `/api/today-board/`). The fetch is cached for an
hour. The value is validated before use — date not older than the last
verified figure, not future-dated, closing rate inside the day's
highest/lowest range. Any failure falls back to the last verified
figure in `lib/hub.ts` with its date showing, and its stale date then
flags the card for a person to check. The stale window for a live rate
is the trading day plus four days, which covers a long weekend.

The parallel dollar is wired to Monierate
(`api.monierate.com/core/rates/latest.json?market=parallel`) and turns
on when `MONIERATE_API_KEY` is set in the Vercel server environment —
the key must never be public or shared in chat. Monierate's figure is
a P2P/fintech aggregate across tracked platforms, not a cash street
quote (checked 27 Dec: ₦1,479.25 vs cash buy about ₦1,495), so the
card labels it "P2P/fintech aggregate" and only publishes it when it
sits within ₦15 of the last verified street range, is under six hours
old, and passes sanity checks. Any failure keeps the verified range
with its date. Cost: first 100 requests free in total, then
$0.01/request; hourly cache is about 720 requests a month, roughly
$6.20/month after the free requests. Confirm public-display terms
with Monierate in writing before relying on it.

## What a person checks, and how often

The other figures are checked in the twice-daily news scans (morning
and evening, Africa/Lagos). Every scan ends with a board check:
changed, unchanged, or stale. A material change is updated the same
day, board and linked guide together, in `lib/hub.ts` (value, note,
`asOf`, `checkedAt`, source, `staleAfter`) plus
`TODAY_BOARD_CHECKED`.

| Figure | Check | Stale rule |
| --- | --- | --- |
| Dollar — official | Automatic from CBN; scan confirms it moved on trading days | Trading day + 4 days |
| Dollar — parallel | Automatic from Monierate when key set (P2P aggregate, ₦15 agreement guard); scans still verify the cash street range both times daily | 1 day |
| Treasury bill | Auction days (usually Wednesdays) | Next expected auction day |
| Cooking gas | Weekly, plus whenever depot prices move; always a range, place named in the guide | 7 days |
| Train fares | Event-driven; expiry date | Discount end date |
| Minimum wage | Event-driven; weekly claim check | 7 days |

## When a card says "checking"

That is the system working: the figure aged out before a fresh one was
verified. The next scan either updates it from a dated source or, if no
trustworthy figure exists yet, leaves the card checking. Do not extend
a stale date just to clear the flag.
