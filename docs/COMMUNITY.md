# Community (Sprint 5)

`/community/` has two parts, both in plain reader words:

- **Ask a money question** — curated common answers (search + topic chips),
  approved reader questions, and an ask form.
- **Prices people are seeing** — approved reader price reports and a report
  form (item, price, place, optional note).

## How submissions work

Submissions reuse the existing checked-first comments system, so no new
database setup is needed and moderation already exists in `/admin`:

- Questions: `comments.post_slug = 'community-questions'`, body lines
  `Topic: ...` / `Question: ...`
- Price reports: `comments.post_slug = 'price-reports'`, body lines
  `Item: ...` / `Price: ...` / `Place: ...` / optional `Note: ...`
- Everything inserts as `pending`; only `approved` rows render. Approve or
  reject in the admin dashboard like any comment. Edit nothing into a price
  or question the reader did not write — reject and ask again instead.
- Guest or signed-in, honeypot + minimum fill time, no clickable links are
  rendered on this page.

## Moderation ritual

- Check the queue with the twice-daily news scan.
- Reject anything with account numbers, PINs, phone numbers, adverts,
  loan/grant offers, or prices with no size/place.
- Prices are dated on the page by submission date; old reports stay as
  history, never present them as today's price.
- When a reader question keeps repeating, turn it into a curated answer
  here or a full guide, then link it.

## Later

Per-question answers, helpful votes, state filters for prices, and alerts
when a watched price changes. Only after the queue proves readers use it.

## Answering comments as the Editorial Desk

In `/admin` → Comments, every reader comment (waiting queue and recent
list) has **Reply as Editorial Desk**. The reply posts approved, under
the reader's comment on the guide, badged "EverydayNaira team".
Replying to a comment still waiting also approves it, so question and
answer show together. Delete your own reply from Recent comments
("Delete reply"); deleting the reader's comment removes its replies too.

One-time setup: run
`supabase/migrations/20261229180000_comment_replies.sql` in the Supabase
SQL editor. Until it runs, comments keep working as before and the
Reply button names that file instead of posting. Readers cannot post
as the Editorial Desk — the insert policy forces reader rows to
pending, top-level and non-editorial.

Answer like a person talking: short, clear, name the safe next step,
never ask for account details, PINs or codes.
