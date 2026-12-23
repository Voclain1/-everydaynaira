-- Comment moderation grants (EverydayNaira)
-- Paste this whole file into the Supabase dashboard SQL editor and run it.
-- Safe to run twice: grants are idempotent and policies are dropped
-- before they are created.
--
-- Why: approving a comment from /admin now runs in a server action
-- that verifies profiles.is_admin, then writes with the secret key
-- (service_role). The 24 Dec 2026 grants migration gave service_role
-- SELECT on comments for the dashboard reads, but not UPDATE/DELETE,
-- so a service-role approve/reject/delete would fail with 42501
-- "permission denied" — grants are checked before RLS, and
-- service_role bypassing RLS does not bypass missing grants.
--
-- The authenticated grants and admin policies from Sprint 7 are
-- re-asserted too, so the browser-session fallback path (used only
-- if SUPABASE_SECRET_KEY is unset) is guaranteed to exist even if
-- part of that migration was applied by hand.

grant select, update, delete on public.comments to service_role;

grant select on public.comments to anon, authenticated;
grant insert on public.comments to anon, authenticated;
grant update, delete on public.comments to authenticated;

grant execute on function public.is_admin() to anon, authenticated;

-- Admins can read every comment (the moderation queue).
drop policy if exists "comments read admin" on public.comments;
create policy "comments read admin" on public.comments
  for select to authenticated
  using (public.is_admin());

-- Only admins moderate.
drop policy if exists "comments update admin" on public.comments;
create policy "comments update admin" on public.comments
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Admins can delete any comment; readers can delete their own.
drop policy if exists "comments delete admin or own" on public.comments;
create policy "comments delete admin or own" on public.comments
  for delete to authenticated
  using (public.is_admin() or user_id = auth.uid());
