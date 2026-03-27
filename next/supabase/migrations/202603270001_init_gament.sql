-- Gament initial schema
-- Run in Supabase SQL editor or with Supabase CLI migrations

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_id uuid not null references auth.users(id) on delete cascade,
  game_type text not null,
  status text not null default 'waiting' check (status in ('waiting', 'active', 'finished')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.room_players (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  game_type text not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create table if not exists public.game_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  score integer not null default 0,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_rooms_code on public.rooms(code);
create index if not exists idx_rooms_host_id on public.rooms(host_id);
create index if not exists idx_room_players_user_id on public.room_players(user_id);
create index if not exists idx_game_results_user_id on public.game_results(user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    split_part(coalesce(new.email, ''), '@', 1)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.room_players enable row level security;
alter table public.game_sessions enable row level security;
alter table public.game_results enable row level security;

drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
on public.profiles
for select
using (true);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "Authenticated users can create rooms" on public.rooms;
create policy "Authenticated users can create rooms"
on public.rooms
for insert
with check (auth.uid() = host_id);

drop policy if exists "Room data is readable by authenticated users" on public.rooms;
create policy "Room data is readable by authenticated users"
on public.rooms
for select
using (auth.uid() is not null);

drop policy if exists "Host can update own room" on public.rooms;
create policy "Host can update own room"
on public.rooms
for update
using (auth.uid() = host_id)
with check (auth.uid() = host_id);

drop policy if exists "Users can join rooms" on public.room_players;
create policy "Users can join rooms"
on public.room_players
for insert
with check (auth.uid() = user_id);

drop policy if exists "Room players are readable by authenticated users" on public.room_players;
create policy "Room players are readable by authenticated users"
on public.room_players
for select
using (auth.uid() is not null);

drop policy if exists "Game sessions are readable by authenticated users" on public.game_sessions;
create policy "Game sessions are readable by authenticated users"
on public.game_sessions
for select
using (auth.uid() is not null);

drop policy if exists "Hosts can create sessions for owned rooms" on public.game_sessions;
create policy "Hosts can create sessions for owned rooms"
on public.game_sessions
for insert
with check (
  exists (
    select 1
    from public.rooms r
    where r.id = room_id and r.host_id = auth.uid()
  )
);

drop policy if exists "Game results are readable by authenticated users" on public.game_results;
create policy "Game results are readable by authenticated users"
on public.game_results
for select
using (auth.uid() is not null);

drop policy if exists "Users can insert own game results" on public.game_results;
create policy "Users can insert own game results"
on public.game_results
for insert
with check (auth.uid() = user_id);
