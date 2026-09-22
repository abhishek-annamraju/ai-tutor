-- Learning Lab — per-user cloud state.
-- Run this once in your Supabase project (Dashboard → SQL Editor → New query → paste → Run).
-- It creates a single row-per-user table holding the learner's whole progress blob, protected by
-- Row Level Security so each user can only ever read/write their own row.

create table if not exists public.user_state (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  -- The full persisted app state: { mastery, credits, planet, tour }. A jsonb blob keeps the client
  -- the source of truth for its shape (see lib/sync/merge.ts) — no migrations when a slice changes.
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Keep updated_at honest on every write.
create or replace function public.user_state_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_state_set_updated_at on public.user_state;
create trigger user_state_set_updated_at
  before update on public.user_state
  for each row execute function public.user_state_touch_updated_at();

-- Row Level Security: a user only ever touches their own row.
alter table public.user_state enable row level security;

drop policy if exists "user_state_select_own" on public.user_state;
create policy "user_state_select_own"
  on public.user_state for select
  using (auth.uid() = user_id);

drop policy if exists "user_state_insert_own" on public.user_state;
create policy "user_state_insert_own"
  on public.user_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "user_state_update_own" on public.user_state;
create policy "user_state_update_own"
  on public.user_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
