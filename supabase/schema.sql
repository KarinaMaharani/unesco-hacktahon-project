-- To Publish or Not to Publish — Supabase schema
-- Run this once in your project's SQL Editor (Supabase dashboard → SQL Editor → New query).
-- After this, run supabase/seed_cards.sql to load the starting content bank.

-- 1. Profiles (one row per real, non-anonymous account)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  is_admin boolean not null default false,  -- see "Making yourself an admin" note near the bottom
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists is_admin boolean not null default false;

-- 2. Field Guide + best-run progress (one row per user, anonymous or real)
create table if not exists public.game_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  discovered jsonb not null default '{}'::jsonb,
  best_runs integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 3. One row per completed/failed run, for history + leaderboard counts
create table if not exists public.runs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  ending_type text not null check (ending_type in ('revolt', 'fired', 'complete')),
  boss_approval integer not null,
  group_toxicity integer not null,
  rounds_completed integer not null,
  created_at timestamptz not null default now()
);

-- 4. Content bank — one row per inspectable post/card. This is what lets you
--    add more content over time (insert more rows) without touching code.
--    A round's four inspectable zones map onto these columns:
--      headline_flagged  → the flaggable word/phrase inside the headline
--      zone2_*            → the secondary zone (a link, a timestamp, or none)
--      image_*             → the embedded image (image_url is optional — see below)
--      decoy_*             → the harmless zone that looks suspicious but isn't
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),

  -- identity
  name text not null unique,               -- e.g. "Outrage Uncle" — shown in the Field Guide once discovered
  category text not null check (category in ('drama', 'official', 'grass', 'sponsored')),
  handle text not null,                    -- e.g. "@UncleTruth99"

  -- headline, split around the flaggable word/phrase
  headline_pre text not null default '',
  headline_flagged text not null,          -- the flaggable word/phrase itself
  headline_post text not null default '',
  headline_flagged_real boolean not null default true,  -- is this actually a tell, or a red herring?
  headline_tell_type text not null check (
    headline_tell_type in ('phrasing', 'link', 'ai_image', 'vague', 'disclosure', 'timestamp', 'stock_photo')
  ),

  -- secondary zone: a link, a timestamp, a badge, or nothing
  zone2_kind text not null default 'none' check (zone2_kind in ('link', 'timestamp', 'badge', 'none')),
  zone2_label text,
  zone2_real boolean,
  zone2_tell_type text check (
    zone2_tell_type in ('phrasing', 'link', 'ai_image', 'vague', 'disclosure', 'timestamp', 'stock_photo')
  ),

  -- image. image_url is OPTIONAL: leave it null to keep the original
  -- "described, not rendered" placeholder-icon treatment, or point it at a
  -- real photo (e.g. uploaded to the `card-images` Storage bucket created
  -- below) once you have art for a card.
  image_label text not null,               -- shown as caption either way, e.g. "zoomed photo, running tap"
  image_url text,
  image_real boolean not null default true,
  image_tell_type text check (
    image_tell_type in ('phrasing', 'link', 'ai_image', 'vague', 'disclosure', 'timestamp', 'stock_photo')
  ),

  -- decoy: styled to look inspectable, but harmless in THIS card
  decoy_kind text not null check (decoy_kind in ('timestamp', 'badge', 'share_count', 'follower_count')),
  decoy_label text not null,
  decoy_real boolean not null default false,

  -- the correct call, and the copy that reacts to it
  should_reject boolean not null,
  boss_hint text not null,                 -- shown when the player opens the phone for a hint
  runs_on text not null,                   -- Field Guide: "runs on <runs_on>"
  track text not null,                     -- Aftermath: "right about <track> in 10"
  tell text not null,                      -- Field Guide: the plain-language description of the tell

  is_active boolean not null default true, -- set false to retire a card without deleting it
  sort_order integer not null default 0,   -- lower sorts first; ties break by created_at
  created_at timestamptz not null default now()
);

-- Row Level Security -------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.game_progress enable row level security;
alter table public.runs enable row level security;
alter table public.cards enable row level security;

-- Reusable check: is the current user an admin? SECURITY DEFINER so it can
-- read profiles.is_admin even from inside a policy on another table.
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- profiles: publicly readable (needed for the leaderboard), only the owner can write
drop policy if exists "profiles are publicly readable" on public.profiles;
create policy "profiles are publicly readable" on public.profiles
  for select using (true);
drop policy if exists "users manage their own profile" on public.profiles;
create policy "users manage their own profile" on public.profiles
  for insert with check (auth.uid() = id);
drop policy if exists "users update their own profile" on public.profiles;
create policy "users update their own profile" on public.profiles
  for update using (auth.uid() = id)
  -- a user can edit their own username, but can't grant themselves admin
  with check (auth.uid() = id and is_admin = (select is_admin from public.profiles where id = auth.uid()));

-- game_progress: publicly readable (leaderboard join), only the owner can write
drop policy if exists "game_progress is publicly readable" on public.game_progress;
create policy "game_progress is publicly readable" on public.game_progress
  for select using (true);
drop policy if exists "users upsert their own progress" on public.game_progress;
create policy "users upsert their own progress" on public.game_progress
  for insert with check (auth.uid() = user_id);
drop policy if exists "users update their own progress" on public.game_progress;
create policy "users update their own progress" on public.game_progress
  for update using (auth.uid() = user_id);

-- runs: publicly readable (leaderboard counts), only the owner can insert
drop policy if exists "runs are publicly readable" on public.runs;
create policy "runs are publicly readable" on public.runs
  for select using (true);
drop policy if exists "users insert their own runs" on public.runs;
create policy "users insert their own runs" on public.runs
  for insert with check (auth.uid() = user_id);

-- cards: readable by anyone (it's game content, needed client-side to play);
-- writes are restricted to admins (profiles.is_admin = true), via the
-- in-app admin pages at /admin/cards or the SQL Editor / Table Editor.
drop policy if exists "active cards are publicly readable" on public.cards;
create policy "active cards are publicly readable" on public.cards
  for select using (is_active = true or public.is_admin());
drop policy if exists "admins manage cards" on public.cards;
create policy "admins manage cards" on public.cards
  for all using (public.is_admin()) with check (public.is_admin());

-- Leaderboard view -----------------------------------------------------------
-- Only real (non-anonymous) accounts show up, since anonymous users have no
-- profile row and the leaderboard is meant to compare people who saved progress.

create or replace view public.leaderboard as
select
  p.id as user_id,
  p.username,
  coalesce(gp.best_runs, 0) as best_runs,
  coalesce((select count(*) from jsonb_object_keys(coalesce(gp.discovered, '{}'::jsonb))), 0) as tells_discovered,
  coalesce(r.total_runs, 0) as total_runs
from public.profiles p
left join public.game_progress gp on gp.user_id = p.id
left join (
  select user_id, count(*) as total_runs from public.runs group by user_id
) r on r.user_id = p.id;

-- Storage bucket for card images --------------------------------------------
-- Public read (so <img> tags work with no auth). Uploads/replaces/deletes are
-- restricted to admins — used by the /admin/cards pages in the app, or you
-- can still upload manually via the Storage tab in the dashboard.

insert into storage.buckets (id, name, public)
values ('card-images', 'card-images', true)
on conflict (id) do nothing;

drop policy if exists "card images are publicly readable" on storage.objects;
create policy "card images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'card-images');

drop policy if exists "admins manage card images" on storage.objects;
create policy "admins manage card images"
  on storage.objects for all
  using (bucket_id = 'card-images' and public.is_admin())
  with check (bucket_id = 'card-images' and public.is_admin());

-- Notes ----------------------------------------------------------------------
-- 1. In Authentication → Providers, enable "Anonymous sign-ins" — required for
--    the "Start your run" flow with no login.
-- 2. In Authentication → URL Configuration, set the Site URL to your deployed
--    (or local dev) app URL, and add "<that-url>/auth/callback" to Redirect URLs.
-- 3. For the smoothest hackathon demo, consider turning OFF "Confirm email"
--    under Authentication → Providers → Email, so signup/save-account works
--    instantly without waiting on a confirmation email. Leave it ON if you
--    want stronger verification.
-- 4. To add more content later: insert a row into public.cards (see
--    supabase/seed_cards.sql for the format), or use the in-app admin pages
--    at /admin/cards once you're an admin (see below). Rounds are drawn from
--    all rows where is_active = true, so you can add, retire
--    (is_active = false), or edit cards at any time without a deploy.
-- 5. Making yourself an admin: sign up for a real account in the app first
--    (so a row exists in public.profiles), then run:
--      update public.profiles set is_admin = true where id =
--        (select id from auth.users where email = 'you@example.com');
--    Admins can reach /admin/cards to create/edit cards and upload images.
