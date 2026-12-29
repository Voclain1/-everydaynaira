-- Admin comment replies (EverydayNaira)
-- Paste this whole file into the Supabase dashboard SQL editor and run it.
-- Safe to run twice: columns/index use IF NOT EXISTS and policies are
-- dropped before they are created.
--
-- Why: /admin could only approve, reject or delete a comment. Readers
-- are now asking real questions (Talaka, NERSI), so the owner needs to
-- answer as "EverydayNaira Editorial Desk" under the reader's comment.
-- A reply is a comments row with parent_id set, is_editorial = true and
-- status 'approved'. Readers can never set those fields: the public
-- insert policy below forces pending, non-editorial, top-level rows.
--
-- Run this BEFORE merging the admin-replies PR, or merge first and run
-- it straight after: the site code falls back to the old columns until
-- this has run, but the Reply button will report this file by name
-- until then. Nothing here changes existing comments.

-- ---------- thread columns ----------
alter table public.comments
  add column if not exists parent_id uuid
    references public.comments (id) on delete cascade;
alter table public.comments
  add column if not exists is_editorial boolean not null default false;

create index if not exists comments_parent_idx
  on public.comments (parent_id, created_at);

-- ---------- one level deep, same guide ----------
-- A reply must point at a top-level comment on the same post_slug.
-- The server action already guarantees this; the trigger stops any
-- other write path from creating nested or cross-guide threads.
create or replace function public.comments_validate_reply()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  parent_row public.comments%rowtype;
begin
  if new.parent_id is null then
    return new;
  end if;
  select * into parent_row from public.comments where id = new.parent_id;
  if not found then
    raise exception 'Reply parent comment does not exist.';
  end if;
  if parent_row.parent_id is not null then
    raise exception 'Replies are one level deep — reply to the top comment.';
  end if;
  if parent_row.post_slug <> new.post_slug then
    raise exception 'Reply must be on the same guide as its parent comment.';
  end if;
  return new;
end;
$$;

drop trigger if exists comments_validate_reply on public.comments;
create trigger comments_validate_reply
  before insert or update of parent_id, post_slug on public.comments
  for each row execute function public.comments_validate_reply();

-- ---------- rate limit: editorial replies are exempt ----------
-- Same 3-per-5-minutes reader limit as Sprint 7, but the Editorial
-- Desk answering a queue of questions must not be throttled.
create or replace function public.comments_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count int;
begin
  if new.is_editorial then
    return new;
  end if;
  select count(*) into recent_count
  from public.comments c
  where c.created_at > now() - interval '5 minutes'
    and (
      (new.user_id is not null and c.user_id = new.user_id)
      or (
        new.user_id is null
        and c.user_id is null
        and lower(c.display_name) = lower(new.display_name)
        and c.post_slug = new.post_slug
      )
    );
  if recent_count >= 3 then
    raise exception 'You are commenting too quickly. Please wait a few minutes and try again.';
  end if;
  return new;
end;
$$;

drop trigger if exists comments_rate_limit on public.comments;
create trigger comments_rate_limit
  before insert on public.comments
  for each row execute function public.comments_rate_limit();

-- ---------- policies ----------
-- Readers: pending, top-level, never editorial. This is what stops a
-- reader posting as "EverydayNaira Editorial Desk" with a team badge.
drop policy if exists "comments insert pending" on public.comments;
create policy "comments insert pending" on public.comments
  for insert to anon, authenticated
  with check (
    status = 'pending'
    and parent_id is null
    and is_editorial = false
    and (user_id is null or user_id = auth.uid())
  );

-- Admins (session fallback path when the secret key is unset) may post
-- an approved editorial reply as themselves. The normal path is the
-- server action with the service-role client, which bypasses RLS.
drop policy if exists "comments insert admin editorial" on public.comments;
create policy "comments insert admin editorial" on public.comments
  for insert to authenticated
  with check (
    public.is_admin()
    and status = 'approved'
    and is_editorial = true
    and parent_id is not null
    and user_id = auth.uid()
  );

-- ---------- grants ----------
-- service_role had select/update/delete for moderation; replies need
-- insert too. Grants are checked before RLS.
grant select, insert, update, delete on public.comments to service_role;
grant select on public.comments to anon, authenticated;
grant insert on public.comments to anon, authenticated;
grant update, delete on public.comments to authenticated;
