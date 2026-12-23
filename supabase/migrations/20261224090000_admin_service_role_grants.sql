-- Admin dashboard reads (EverydayNaira)
-- Paste this whole file into the Supabase dashboard SQL editor and run it.
-- Safe to run twice: grants are idempotent.
--
-- Why: this project does NOT auto-expose new tables, and the earlier
-- migrations granted the dashboard tables only to anon/authenticated.
-- The owner admin dashboard reads across users with the secret key
-- (service_role). service_role bypasses row-level security, but table
-- grants are checked BEFORE RLS — without a grant every cross-user
-- read fails with 42501 "permission denied", which the dashboard used
-- to swallow into empty lists. push_subscriptions got this grant by
-- hand on 11 Dec 2026 for the push route; these are the rest.
-- Read-only and table-scoped on purpose: no bulk all-tables grant.

grant select on public.profiles to service_role;
grant select on public.comments to service_role;
grant select on public.daily_checkins to service_role;
grant select on public.challenge_enrolments to service_role;
grant select on public.preferences to service_role;
grant select on public.saved_guides to service_role;
grant select on public.push_subscriptions to service_role;
