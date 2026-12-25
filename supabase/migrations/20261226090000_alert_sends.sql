-- Deadline reminder send record: one row per reminder per channel.
-- The unique pair is what stops the same reminder going out twice.
create table if not exists public.alert_sends (
  id uuid primary key default gen_random_uuid(),
  reminder_key text not null,
  channel text not null check (channel in ('email', 'push')),
  sent_by text not null,
  detail text,
  created_at timestamptz not null default now(),
  unique (reminder_key, channel)
);
alter table public.alert_sends enable row level security;
grant select, insert, update on public.alert_sends to service_role;
