-- Organiser watchlist (14 Nov 2026; applied 29 Nov 2026). Rob, 13 Nov: "we're not learning ... no mechanism to revisit key sites".
-- One row per organiser per platform, seeded from the Places directory and approved events, revisited weekly.
-- Instagram rows are read by comms-blkout scripts/ig-watchlist.py (GitHub Action ig-watchlist.yml) via Meta Business Discovery.
-- Finds go to moderation as pending, like every source.
create table if not exists public.event_watchlist (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('outsavvy','eventbrite','instagram','website')),
  handle text not null,            -- outsavvy organiser slug | eventbrite organizer id | instagram username | url
  name text,
  source text not null default 'manual' check (source in ('approved_events','places','manual')),
  added_at timestamptz not null default now(),
  last_checked_at timestamptz,
  last_found integer,
  last_error text,
  active boolean not null default true,
  unique (platform, handle)
);
alter table public.event_watchlist enable row level security;   -- service role only; nothing public reads it

-- Ledger of posts already read, so no post is processed (or paid for) twice.
create table if not exists public.event_watchlist_seen (
  permalink text primary key,
  handle text not null,
  posted_at timestamptz,
  seen_at timestamptz not null default now(),
  result text                       -- not_event | past | duplicate | inserted:<event id> | failed
);
alter table public.event_watchlist_seen enable row level security;
