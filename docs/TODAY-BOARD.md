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
| Dollar — parallel | Both scans; dated range from two independent quotes; widen the range when quotes conflict | 1 day |
| Treasury bill | Auction days (usually Wednesdays) | Next expected auction day |
| Cooking gas | Weekly, plus whenever depot prices move; always a range, place named in the guide | 7 days |
| Train fares | Event-driven; expiry date | Discount end date |
| Minimum wage | Event-driven; weekly claim check | 7 days |

## When a card says "checking"

That is the system working: the figure aged out before a fresh one was
verified. The next scan either updates it from a dated source or, if no
trustworthy figure exists yet, leaves the card checking. Do not extend
a stale date just to clear the flag.
