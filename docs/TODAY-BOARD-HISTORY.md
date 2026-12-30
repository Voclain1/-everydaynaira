# Today Board history — recording the figures, honestly

The Today Board shows today's figures. This file is about keeping
yesterday's, so that a month from now we can say what the dollar gap,
the Treasury bill rate or the cooking-gas price actually was on a
given day — from a record, not from memory.

The record lives in `data/board-history.json` and is served, with the
live board beside it, at `/api/today-board/history/`. The press page
(`/press/`) points journalists to it.

## The rules

- **One snapshot per day, added after the day's checks.** The evening
  scan appends that day's board once the figures have been verified
  for the day. A snapshot is the board exactly as checked: every
  figure keeps its own `asOf` date, `checkedAt` date, named source and
  source link.
- **Never backfill.** If a day was not recorded, it stays missing. Do
  not reconstruct a past day from articles, memory or another site's
  chart, and do not copy today's figures into yesterday's slot. A gap
  in the record is honest; a filled-in gap is a made-up figure with
  our name on it.
- **Never edit a recorded snapshot to match later knowledge.** If a
  figure was later corrected, the correction belongs in the board and
  in a note on the snapshot (`note` field) saying what changed and
  when — the original record stays visible.
- **The seed snapshot is labelled for what it is.** History recording
  started on 30 December 2026. The first entry is the last board
  checked by a person before recording began (checked 29 December
  2026, the figures in `lib/hub.ts` at that point), recorded on
  30 December and labelled as such. There are no earlier snapshots,
  because none were recorded.

## Snapshot shape

```json
{
  "date": "2026-12-29",
  "checkedAt": "2026-12-29",
  "recordedAt": "2026-12-30",
  "note": "Why this entry exists and anything a reader should know.",
  "items": [ "the board items, exactly as checked" ]
}
```

`date` is the Lagos day the snapshot describes, `checkedAt` the day
the board was last checked by a person, and `recordedAt` the day the
snapshot was added to this file. Keep snapshots in date order, oldest
first.

## What it is for

- A monthly money note ("Nigeria money prices this month") written
  from recorded figures, starting with January 2027 once a full month
  is on record.
- Answering "what was the rate last month?" for readers and
  journalists without guessing.
- Spotting slow moves — the dollar gap widening, gas creeping up —
  that a single day's board cannot show.

Until a full month is recorded, do not publish trend claims from this
file. A handful of days is a start, not a trend.
