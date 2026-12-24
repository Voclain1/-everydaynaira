# EverydayNaira newsletter — how we use the list efficiently

Set up 24 December 2026, when the admin dashboard showed 10 account
opt-ins. Audit finding: those 10 (`preferences.newsletter`) synced
nowhere, and the public form went straight to Brevo with no site record.
Two disconnected lists, neither fully usable. This system unifies them.

## The system

- **Consent ledger** — `newsletter_subscribers` in Supabase is the single
  record of who consented, from where, and whether they unsubscribed.
  Both the public form and the account preference toggle write here.
- **Sender** — Brevo owns campaign sending and per-recipient unsubscribe
  handling. Resend stays transactional (auth emails, contact form).
- **Welcome** — sent once per subscriber via Brevo transactional email,
  with a signed one-click unsubscribe link.
- **Admin desk** — `/admin/newsletter/` shows account opt-ins vs ledger
  vs Brevo-synced counts, setup check, composer with exact preview,
  audience sync, Brevo draft, test-to-admin, and an approval-gated send
  (type `SEND`). Campaign history is logged in `newsletter_campaigns`.
- **No automatic sends.** There is no cron campaign. Every send is
  previewed, tested, and approved by Voclain.

## Cadence that respects a small list

With ~10–100 subscribers, trust is the asset. Efficient use:

1. **Welcome immediately** (automatic, once). Sets the promise: one short
   email a week.
2. **Weekly digest, one email** — Sunday evening or Monday morning Lagos
   time. Up to 5 guides, one small money action, plain intro. This is
   the main product; protect its regularity over everything else.
3. **New-article email only for major guides** (banking problems, dated
   money changes people must act on). Routine posts ride the digest —
   emailing every article trains unsubscribes.
4. **Never** buy, scrape, or import addresses without consent. Every
   address in the ledger has a source and a consent timestamp.

Measure: opens/clicks in Brevo, UTM sessions (`utm_source=newsletter`),
unsubscribes per send (keep under ~1%), and signups per week. At this
size, replies are gold — the reply-to is a real inbox; answer them.

## First-send checklist (one time)

1. Run `supabase/migrations/20261224110000_newsletter_ledger.sql` in the
   Supabase SQL editor (creates tables, grants, backfills account
   opt-ins into the ledger).
2. In Brevo: create the list, verify the sender domain/address
   (`hello@everydaynaira.com` — DKIM/SPF/DMARC), create an API key.
3. In Vercel set `BREVO_API_KEY`, `BREVO_LIST_ID`,
   `NEWSLETTER_FROM_EMAIL`, `NEWSLETTER_FROM_NAME`, and
   `NEWSLETTER_UNSUBSCRIBE_SECRET` (any long random string).
4. Open `/admin/newsletter/` — setup check should be all configured.
5. **Sync audience to Brevo**, compose the first weekly digest, create
   the draft, send a test to yourself, check links + unsubscribe footer
   on phone and desktop.
6. Type `SEND` only when the test looks right.

## Compliance notes

- Consent is explicit (form submit or account toggle), recorded with
  source + timestamp; unsubscribe suppresses in the ledger, the account
  preference, and Brevo.
- Campaign HTML carries Brevo's `{{ unsubscribe }}` placeholder; Brevo
  replaces it per recipient. Welcome email carries our signed link and a
  `List-Unsubscribe` header.
- Account deletion withdraws newsletter consent first.
- Keep the sender identity honest: EverydayNaira, real reply-to, no
  misleading subject lines.
