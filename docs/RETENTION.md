# EverydayNaira retention plan — habit, not addiction

Goal (Voclain, 23 Dec 2026): readers who created accounts should keep
coming back daily, and later live in the app. We build that with a
useful daily habit, never with dark patterns.

## Guardrails (non-negotiable)

- No gambling mechanics: no points-for-prizes, spin wheels, loot, or
  paid streak repair. No leaderboards shaming low savers.
- No loss framing: missing a day never wipes progress (one grace day a
  week is built in), rest days count, weekly goal is 5 of 7.
- No fake urgency, no infinite feed, no autoplay, no notification spam:
  maximum one reminder a day, only if the reader opted in, and it stops
  the moment they check in.
- Every prompt must help the reader's money, not just our metrics.
- Account deletion removes habit data too (migration updates
  `delete_current_user()`).

## Audit — what already existed (Dec 2026)

| Surface | State before this sprint |
|---|---|
| Accounts | Supabase auth (email + Google), profiles, display name |
| Dashboard | Recommended, saved guides, continue reading, calculator history, preferences, push toggle, moderation, delete account |
| Personalisation | Interests + reading history → homepage + dashboard recommendations, with an honest "why these" line |
| Saved / history | `saved_guides`, `reading_history` with progress, `calculator_snapshots` |
| Comments | Approve-first, anti-spam rate limit, moderation queue |
| Push | Self-hosted web push, broadcast on new guide, popup + prompts; subscribers still ~0 — the opt-in moment is the problem, not the tech |
| Email | Brevo newsletter signup; preference flags stored but no digest sender yet |
| PWA | Manifest, icons, service worker, install prompt (Chromium + iOS hint) |
| Missing | Any daily reason to return; streaks; challenges; reminder triggers; retention metrics |

## This sprint (draft PR)

1. **Daily money check-in** (`components/DailyCheckIn.tsx`, `lib/habits.ts`)
   One tap on dashboard + homepage (signed-in only): *I saved something /
   I spent with a plan / Rest day*, plus a rotating one-line money prompt
   that changes at Lagos midnight. Forgiving streak, 5-of-7 weekly bar,
   gentle milestones (3/7/14/30/100 days).
2. **Opt-in challenges** — 7-day small saving, know-your-charges,
   3-day impulse pause. Self-paced, quit anytime, no prizes.
3. **Your money week** dashboard summary: saved, in-progress, calculator
   results — honest counts, no score.
4. **Reminder preferences** — `daily_reminder` and `weekly_digest`,
   both opt-in, default off, stored on the account.
5. **PWA shortcuts** — long-press app icon → Daily check-in / Calculators
   / Guides; `start_url` tagged `?source=pwa` so installs are measurable.
6. **Migration** `20261223120000_retention_habits.sql` — `daily_checkins`,
   `challenge_enrolments`, preference columns, RLS own-rows, deletion.
   UI hides gracefully until it runs.

## Triggers (next step, needs sender work)

- **Daily reminder (push first, email fallback):** one scheduled job
  (e.g. 19:00 Africa/Lagos) selects users with `daily_reminder = true`
  and no check-in today, sends one push to their linked
  `push_subscriptions` rows: "Today's money check-in takes 10 seconds."
  Requires extracting the web-push sender from `app/api/push/notify`
  into a shared module with per-user targeting — do not broadcast.
- **Weekly digest (Sunday):** Brevo/Resend email to `weekly_digest`
  users: check-ins this week, one saved guide to finish, one new guide
  in their interests, calculator result worth re-running.
- **Saved-guide nudge:** guide saved >7 days and unread → include in
  digest only, never a standalone nag.
- **Comment reply:** notify when a comment is approved/replied to
  (needs reply threading first).
- **Calculator re-run:** monthly, in digest: "Your budget result from
  last month — has anything changed?"

## Metrics (measure habit health, not time-on-site)

- Activation: % of new accounts that check in within 24h; % choosing
  interests; % enabling push at the check-in moment.
- Habit: D1/D7/D30 return rate of account holders; check-ins per
  active user per week (target median ≥4, goal is 5); streak-length
  distribution; % weeks hitting 5-of-7.
- Value: saved→read completion, calculator saves per user, comment
  approval rate, guide reads per returning user.
- Guardrail metrics: reminder opt-out rate, push unsubscribe rate,
  account deletions, "rest day" share (healthy if non-zero — it means
  people trust the system). If opt-outs spike, reduce frequency.
- PWA: installs (`source=pwa` sessions), standalone return rate.

## App future

The PWA is the app for now: install prompt after first check-in (the
moment of value), shortcuts, offline saved guides via service worker
(next), then wrap (Capacitor/TWA) only when PWA retention proves the
habit. Native push replaces web push at that point; the check-in,
streak and challenge data model carries over unchanged.
