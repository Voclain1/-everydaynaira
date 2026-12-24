-- Newsletter consent ledger + campaign log (24 Dec 2026).
-- Run in the Supabase SQL editor (project everydaynaira). Safe to run twice.
--
-- Why: the public form went straight to Brevo with no site record, and the
-- account preference (preferences.newsletter) synced nowhere. This ledger is
-- the single consent record both paths write to; Brevo remains the sender.

create table if not exists public.newsletter_subscribers (
  email text primary key,
  user_id uuid references auth.users (id) on delete set null,
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  source text not null default 'site',
  consent_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  brevo_synced_at timestamptz,
  sync_error text,
  welcome_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.newsletter_campaigns (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('weekly', 'article')),
  subject text not null,
  post_slugs text[] not null default '{}'::text[],
  brevo_campaign_id bigint,
  status text not null default 'draft' check (status in ('draft', 'test_sent', 'sent', 'failed')),
  created_by text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

alter table public.newsletter_subscribers enable row level security;
alter table public.newsletter_campaigns enable row level security;

-- No anon/authenticated policies: only the server (service_role) touches
-- these tables. Grants are explicit because this project does not
-- auto-expose new tables (the fake-zero admin bug, 24 Dec 2026).
grant select, insert, update, delete on public.newsletter_subscribers to service_role;
grant select, insert, update, delete on public.newsletter_campaigns to service_role;

-- Backfill consent from existing account opt-ins so the first sync has the
-- full list. Emails come from auth.users; source marks the origin honestly.
insert into public.newsletter_subscribers (email, user_id, status, source, consent_at)
select lower(u.email), u.id, 'subscribed', 'account-preference-backfill', p.updated_at
from public.preferences p
join auth.users u on u.id = p.user_id
where p.newsletter = true and u.email is not null
on conflict (email) do nothing;
