-- ============================================================================
-- Eonjeba (언제바) — initial schema
-- 사용법: Supabase Dashboard → SQL Editor → New query → 붙여넣기 → Run.
-- 반복 실행해도 안전하도록 idempotent하게 작성됨.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------

create table if not exists public.users (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  email           text,
  calendar_tokens jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now()
);

create table if not exists public.rooms (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  dates         jsonb not null,                  -- ["2026-04-15", ...]
  start_time    smallint not null check (start_time between 0 and 24),
  end_time      smallint not null check (end_time between 0 and 24),
  created_by    uuid references public.users(id) on delete set null,
  summary_cache text,                            -- Negotiator Agent의 마지막 요약
  created_at    timestamptz not null default now(),
  check (end_time > start_time)
);

create table if not exists public.availabilities (
  id           uuid primary key default gen_random_uuid(),
  room_id      uuid not null references public.rooms(id) on delete cascade,
  user_id      uuid not null references public.users(id) on delete cascade,
  time_slots   jsonb not null default '[]'::jsonb,  -- ["2026-04-15-10:00", ...]
  is_ai_filled boolean not null default false,
  updated_at   timestamptz not null default now(),
  unique (room_id, user_id)
);

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------

create index if not exists idx_availabilities_room  on public.availabilities(room_id);
create index if not exists idx_availabilities_user  on public.availabilities(user_id);
create index if not exists idx_rooms_created_by     on public.rooms(created_by);

-- ----------------------------------------------------------------------------
-- updated_at 자동 갱신 트리거
-- ----------------------------------------------------------------------------

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_availabilities_touch on public.availabilities;
create trigger trg_availabilities_touch
  before update on public.availabilities
  for each row execute function public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security
--
-- 현재는 익명 사용자 기반(가입/인증 없음) 프로토타입이라 모든 작업을 허용하는
-- "permissive" 정책. Supabase Auth 도입 시점에 auth.uid() 기반으로 좁힐 것.
-- ----------------------------------------------------------------------------

alter table public.users          enable row level security;
alter table public.rooms          enable row level security;
alter table public.availabilities enable row level security;

drop policy if exists "users_anon_all" on public.users;
create policy "users_anon_all" on public.users
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "rooms_anon_all" on public.rooms;
create policy "rooms_anon_all" on public.rooms
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "availabilities_anon_all" on public.availabilities;
create policy "availabilities_anon_all" on public.availabilities
  for all to anon, authenticated using (true) with check (true);

-- ----------------------------------------------------------------------------
-- Realtime
-- 모임 화면에서 다른 참여자의 변경을 실시간 반영하기 위함.
-- ----------------------------------------------------------------------------

alter publication supabase_realtime add table public.availabilities;
alter publication supabase_realtime add table public.rooms;
