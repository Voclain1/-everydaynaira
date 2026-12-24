-- Push subscribe fix (25 Dec 2026).
--
-- Root cause of zero subscribers: PushToggle upserted from the browser
-- with the publishable key. INSERT ... ON CONFLICT DO UPDATE requires
-- SELECT privilege and a SELECT policy, which push_subscriptions
-- deliberately never gave anon/authenticated (a public SELECT policy
-- would expose anonymous endpoints/keys). Every subscribe failed with
-- 42501 permission denied, hidden behind a generic client message.
--
-- Subscriptions are now saved by POST /api/push/subscribe/ with the
-- secret key (service_role), like the notify route. service_role
-- bypasses RLS but grants are checked first, and it only ever got
-- select (Dec 11/24 grants) + delete (Dec 11) by hand — insert and
-- update were missing, so the server upsert would fail the same way.
--
-- Safe to run twice: grants are idempotent. Table-scoped on purpose.
-- Do NOT add a public SELECT grant/policy to fix this from the browser.

grant select, insert, update, delete on public.push_subscriptions to service_role;
