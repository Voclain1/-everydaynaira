-- Retention habits: daily money check-in, opt-in challenges, reminder prefs.
-- Paste into the Supabase SQL editor and run. Safe to run twice.
-- Run AFTER sprint 6 + 7 migrations. The site hides the check-in UI
-- gracefully until this has run, so deploy order is not critical.

create table if not exists public.daily_checkins (
  user_id uuid not null references auth.users (id) on delete cascade,
  checkin_date date not null,
  answer text not null check (answer in ('saved', 'spent_wisely', 'rest')),
  created_at timestamptz not null default now(),
  primary key (user_id, checkin_date)
);

create table if not exists public.challenge_enrolments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  challenge_id text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists challenge_enrolments_user_idx
  on public.challenge_enrolments (user_id, started_at desc);

-- Reminder preferences: strictly opt-in, both default off.
alter table public.preferences
  add column if not exists daily_reminder boolean not null default false;
alter table public.preferences
  add column if not exists weekly_digest boolean not null default false;

alter table public.daily_checkins enable row level security;
alter table public.challenge_enrolments enable row level security;

drop policy if exists "daily_checkins own rows" on public.daily_checkins;
create policy "daily_checkins own rows" on public.daily_checkins
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "challenge_enrolments own rows" on public.challenge_enrolments;
create policy "challenge_enrolments own rows" on public.challenge_enrolments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update, delete on public.daily_checkins to authenticated;
grant select, insert, update, delete on public.challenge_enrolments to authenticated;

-- Account deletion must also remove habit data (replaces sprint 7 version).
create or replace function public.delete_current_user()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not signed in.';
  end if;
  update public.comments set user_id = null where user_id = uid;
  delete from public.daily_checkins where user_id = uid;
  delete from public.challenge_enrolments where user_id = uid;
  delete from public.push_subscriptions where user_id = uid;
  delete from public.calculator_snapshots where user_id = uid;
  delete from public.reading_history where user_id = uid;
  delete from public.saved_guides where user_id = uid;
  delete from public.preferences where user_id = uid;
  delete from public.profiles where id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_current_user() from public;
grant execute on function public.delete_current_user() to authenticated;
