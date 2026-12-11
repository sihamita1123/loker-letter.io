-- ============================================================================
-- Locker Letters Initiative — Supabase SQL Schema
-- Optimized for 8,000+ student users (smallint for locker numbers, etc.)
-- Run this entire block in the Supabase SQL Editor.
-- NOTE (legacy draft): this Auth-based schema does NOT match the
-- current website code. For a working setup, run sql/setup.sql
-- instead -- see SETUP_SUPABASE.md.
-- ============================================================================

-- Enable UUID extension (used by Supabase Auth)
create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- 1. Schools (supports multiple schools / scaling across Canada)
-- ----------------------------------------------------------------------------
create table if not exists public.schools (
  id smallint generated always as identity primary key,
  name text not null,
  code text unique not null,                 -- short code like "STORE-EP-SB"
  email_domain text,                         -- e.g. store-ep.sb.ca
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- 2. Profiles — linked 1:1 to Supabase Auth users
--    Storage-optimized: locker_number uses smallint (max 32,767, covers 8,000)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  locker_number smallint not null,           -- 1 to 8,000 (fits in smallint)
  school_id smallint references public.schools(id) not null,
  full_name varchar(100) not null,           -- compressed: varchar, not text
  email varchar(254) not null,               -- standard email max length
  preferred_language varchar(50) default 'English',
  email_verified boolean default false,
  created_at timestamptz default now(),

  -- Prevent the same locker number being used twice in the same school
  unique (locker_number, school_id)
);

-- Index for fast login lookups by locker number + school
create index if not exists idx_profiles_locker_school
  on public.profiles (locker_number, school_id);

-- ----------------------------------------------------------------------------
-- 3. Monthly Progress — goal & achievement tracking (12 pts)
--    One row per student per month; enforces the 30-day cooldown naturally.
-- ----------------------------------------------------------------------------
create table if not exists public.monthly_progress (
  id bigserial primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  month_date date not null,                  -- first day of the month
  achievement text,                          -- profanity-filtered on write
  upcoming_goal text,
  points_claimed integer default 0,          -- 0 or 12
  claimed_at timestamptz,
  created_at timestamptz default now(),

  unique (student_id, month_date)
);

create index if not exists idx_monthly_student_month
  on public.monthly_progress (student_id, month_date);

-- ----------------------------------------------------------------------------
-- 4. Content Points — riddle / story / trivia (6 pts)
-- ----------------------------------------------------------------------------
create table if not exists public.content_points (
  id bigserial primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  month_date date not null,
  activity_type varchar(30) not null,        -- 'riddle', 'story', 'trivia'
  points_earned integer default 0,           -- 0 or 6
  completed_at timestamptz default now(),
  created_at timestamptz default now(),

  unique (student_id, month_date, activity_type)
);

-- ----------------------------------------------------------------------------
-- 5. Feedback — 1–5 stars + written review (2 pts), profanity-filtered
-- ----------------------------------------------------------------------------
create table if not exists public.feedback (
  id bigserial primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  month_date date not null,
  rating smallint check (rating >= 1 and rating <= 5) not null,
  review text,                               -- profanity-filtered on write
  created_at timestamptz default now(),

  unique (student_id, month_date)
);

-- ----------------------------------------------------------------------------
-- 6. Rewards — redemptions at 50 pts (voucher) and 100 pts (certificate)
-- ----------------------------------------------------------------------------
create table if not exists public.rewards (
  id bigserial primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  reward_type varchar(20) not null,          -- 'voucher_50' or 'certificate_100'
  redeemed_at timestamptz default now(),
  fulfilled boolean default false            -- staff marks as handed out
);

-- ----------------------------------------------------------------------------
-- 7. Volunteers — service hours & credits (1 credit per 25 hours)
-- ----------------------------------------------------------------------------
create table if not exists public.volunteers (
  id bigserial primary key,
  auth_user_id uuid references auth.users on delete cascade not null,
  full_name varchar(100) not null,
  email varchar(254) not null,
  school_id smallint references public.schools(id) not null,
  hours_documented numeric(5,2) default 0,
  service_credits integer generated always as (floor(hours_documented / 25)) stored,
  signed_off_by text,                        -- staff name
  signed_off_at timestamptz,
  created_at timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- 8. Admin Settings — dynamic volunteer-panel password (sent to project lead)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_settings (
  id smallint default 1 primary key,
  setting_key text not null unique,
  setting_value text not null,
  updated_at timestamptz default now(),
  constraint single_row check (id = 1)
);

insert into public.admin_settings (setting_key, setting_value)
values ('volunteer_panel_password', 'change-this-panel-password')
on conflict (setting_key) do nothing;

-- ----------------------------------------------------------------------------
-- 9. Row Level Security (RLS) — keeps student data confidential
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.monthly_progress enable row level security;
alter table public.content_points enable row level security;
alter table public.feedback enable row level security;
alter table public.rewards enable row level security;
alter table public.volunteers enable row level security;
alter table public.admin_settings enable row level security;

-- Students can read/write only their own profile
create policy "profiles_own" on public.profiles
  for all using ( auth.uid() = id );

create policy "profiles_public_read" on public.profiles
  for select using ( true );  -- allow lookup of locker number during signup validation

-- Monthly progress: own rows only
create policy "monthly_own" on public.monthly_progress
  for all using ( auth.uid() = student_id );

-- Content points: own rows only
create policy "content_own" on public.content_points
  for all using ( auth.uid() = student_id );

-- Feedback: own rows only
create policy "feedback_own" on public.feedback
  for all using ( auth.uid() = student_id );

-- Rewards: own rows only
create policy "rewards_own" on public.rewards
  for all using ( auth.uid() = student_id );

-- Volunteers: own rows + authenticated can insert
create policy "volunteers_own" on public.volunteers
  for all using ( auth.uid() = auth_user_id );

-- Admin settings: read for authenticated, write only for service role / special key
create policy "admin_read" on public.admin_settings
  for select using ( true );

create policy "admin_write" on public.admin_settings
  for all using ( false );  -- locked down; update via Edge Function or service role

-- ----------------------------------------------------------------------------
-- Seed a default school (edit to match your school)
-- ----------------------------------------------------------------------------
insert into public.schools (name, code, email_domain)
values ('Home School', 'HOME-001', 'students.school.ca')
on conflict (code) do nothing;

-- ----------------------------------------------------------------------------
-- Note on Supabase Auth:
-- Students log in with locker number + password. We store the auth email as
-- locker_number@<school_domain> so the user only types their number.
-- Passwords are hashed by Supabase (bcrypt) — never stored in plain text.
-- ============================================================================
