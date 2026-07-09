-- Run this once in your Supabase project's SQL Editor (Supabase dashboard ->
-- SQL Editor -> New query -> paste this -> Run).

create table if not exists entries (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  hustle_name text not null,
  entry_date date not null default current_date,
  revenue numeric not null default 0,
  materials_cost numeric not null default 0,
  platform_fees numeric not null default 0,
  mileage numeric not null default 0,
  other_expenses numeric not null default 0,
  hours_worked numeric not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists entries_user_id_idx on entries (user_id);
create index if not exists entries_user_id_date_idx on entries (user_id, entry_date desc);

-- Row-level security is on, with no policies defined. This table is only
-- ever touched by API routes using the service role key (which bypasses
-- RLS), never directly from the browser — so no policies are needed.
alter table entries enable row level security;
