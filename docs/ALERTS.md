# Deadline reminders — how sending works

Built 26 December 2026 (hub sprint 6). Plain rule: **nothing sends by
itself, and nothing sends without Voclain's approval.**

- Reminders come from the opportunities data (`lib/opportunities.ts`).
  A reminder is due 14, 7, 3, 1 and 0 days before an opening or closing
  date. Entries with no verified date never produce a reminder.
- Admin page: `/admin/alerts/` (owner only). It shows the exact email
  and notification words, how many people/devices would get them, and
  which reminders already went out.
- Flow for every send: read the preview → "Send test email to me" →
  check inbox → type `SEND` → press Send email and/or Send notification.
- Email goes only to readers who asked for opportunity reminders
  (consent ledger source `opportunities-alerts`, still subscribed),
  through Brevo, with a working stop link in every email.
- Notifications go to every device that turned them on, through the
  existing site notification sender.
- Double-send protection: `alert_sends` records each reminder per
  channel before sending; the same reminder can never go out twice.
  If that table is missing, sending is blocked, not improvised.

One-time setup before the first real send: run
`supabase/migrations/20261226090000_alert_sends.sql` in the Supabase
SQL editor. Email/notification settings already exist from the
newsletter and push setup.

Later, only if readers use it: automatic sending on the due day
(still with a same-day approval), and per-topic choices saved to the
reader's account instead of only on their device.
