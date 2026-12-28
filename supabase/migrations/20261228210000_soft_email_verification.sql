-- Soft email verification (EverydayNaira, 28 Dec 2026)
-- Paste this whole file into the Supabase dashboard SQL editor and run it.
-- Safe to run twice.
--
-- Readers sign up and sign in straight away; confirming their email
-- address no longer blocks them. profiles.email_verified_at is the
-- honest record of who has proved the address is theirs. It is NOT
-- auth.users.email_confirmed_at: once Supabase "Confirm email" is
-- switched off (required for instant sign-in), Supabase stamps that
-- column for every new sign-up whether or not anyone opened the
-- inbox.
--
-- ROLLOUT ORDER (see docs/EMAIL-VERIFICATION.md):
--   1. Run this migration (backfill below is only truthful while the
--      old blocking confirmation flow is still on).
--   2. Merge/deploy the matching code.
--   3. Supabase dashboard -> Authentication -> Sign In / Providers ->
--      Email -> switch "Confirm email" OFF.
--   4. Run the unlock statement at the bottom of this file so readers
--      who signed up earlier and never clicked can sign in too. Their
--      profiles.email_verified_at stays empty, so they see the
--      dashboard note and can confirm properly.

alter table public.profiles
  add column if not exists email_verified_at timestamptz;
alter table public.profiles
  add column if not exists email_verification_sent_at timestamptz;

-- One-time backfill, truthful only before step 3 above:
--  * Google readers: Google has already proved the address.
--  * Email readers who clicked the old confirmation link: they have
--    both a confirmation time and a confirmation email on record.
--    Readers auto-confirmed after step 3 (or unlocked in step 4, which
--    clears confirmation_sent_at) have no confirmation email on
--    record, so re-running this file later cannot falsely verify them.
update public.profiles p
set email_verified_at = coalesce(u.email_confirmed_at, now())
from auth.users u
where u.id = p.id
  and p.email_verified_at is null
  and (
    exists (
      select 1 from auth.identities i
      where i.user_id = u.id and i.provider = 'google'
    )
    or (u.email_confirmed_at is not null and u.confirmation_sent_at is not null)
  );

-- ---------- confirmation tokens ----------
-- Only the SHA-256 hash of each link token is stored. Server-only:
-- no anon/authenticated grants and no policies, so the Data API
-- cannot read or write this table at all. service_role gets explicit
-- grants because this project does not auto-expose new tables and
-- grants are checked before RLS (the silent-zero lesson).
create table if not exists public.email_verification_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists email_verification_tokens_user_time_idx
  on public.email_verification_tokens (user_id, created_at desc);

alter table public.email_verification_tokens enable row level security;
revoke all on public.email_verification_tokens from anon, authenticated;
grant select, insert, update, delete on public.email_verification_tokens to service_role;

-- ---------- protect verification + admin flags ----------
-- profiles has an own-rows policy with table-wide update/insert
-- grants, which would let a reader set their own email_verified_at
-- (or is_admin) through the Data API. Narrow the write grants to the
-- one column readers may change: their display name. The server
-- (service_role) keeps full access for verification writes.
revoke insert, update on public.profiles from authenticated;
grant insert (id, display_name) on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select, update on public.profiles to service_role;

-- ---------- STEP 4: run separately AFTER switching Confirm email off ----------
-- Unlocks readers who signed up under the old blocking flow and never
-- clicked: Supabase still refuses their password sign-in until
-- email_confirmed_at is set, even after the setting is switched off.
-- This only opens the sign-in door; profiles.email_verified_at stays
-- empty, so they still see the dashboard confirmation note.
-- confirmation_sent_at is cleared so the backfill above can never
-- mistake them for readers who proved their address.
--
-- update auth.users u
-- set email_confirmed_at = now(),
--     confirmation_sent_at = null
-- where u.email_confirmed_at is null
--   and exists (
--     select 1 from auth.identities i
--     where i.user_id = u.id and i.provider = 'email'
--   );
