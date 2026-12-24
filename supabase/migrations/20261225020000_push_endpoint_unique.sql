-- Push subscribe fix, 25 Dec 2026.
-- Live POST /api/push/subscribe/ returned 500: "there is no unique or
-- exclusion constraint matching the ON CONFLICT specification".
-- push_subscriptions.endpoint never had a unique constraint, so the
-- PR #62 upsert could never save and subscribers stayed at 0.
-- The API now delete-then-inserts (works without this migration);
-- this index makes endpoint truly unique going forward.
-- Safe to run in Supabase SQL editor; dedupes first, keeping newest.
delete from public.push_subscriptions a
using public.push_subscriptions b
where a.endpoint = b.endpoint and a.ctid < b.ctid;
create unique index if not exists push_subscriptions_endpoint_key
  on public.push_subscriptions (endpoint);
grant select, insert, update, delete on public.push_subscriptions to service_role;
