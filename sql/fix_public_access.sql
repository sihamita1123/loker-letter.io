-- ============================================================================
-- Locker Letters -- make the database public to the anon key (quick fix)
-- ============================================================================
-- RUN THIS when you see any of these on the website:
--   * the school dropdown is empty or stuck on the sample school
--   * signup says "Could not check this locker"
--   * sign-in says "School not found" even though the school exists
--
-- HOW: Supabase SQL Editor -> + New query -> paste this whole file -> Run.
-- It is safe to run more than once and it does not delete any data.
-- (Full first-time setup is in SETUP_SUPABASE.md; this file only fixes
-- the access rules on an existing project.)
-- ============================================================================

-- Columns the current website expects (added only if missing)
alter table public.schools add column if not exists is_active boolean default true;
update public.schools set is_active = true where is_active is null;

alter table public.feedback add column if not exists volunteer_reply text;
alter table public.feedback add column if not exists replied_by text;
alter table public.feedback add column if not exists replied_at timestamptz;

-- Turn on Row Level Security, then allow the public anon key full access
alter table public.schools          enable row level security;
alter table public.profiles         enable row level security;
alter table public.monthly_progress enable row level security;
alter table public.content_points   enable row level security;
alter table public.feedback         enable row level security;
alter table public.rewards          enable row level security;
alter table public.volunteers       enable row level security;
alter table public.admin_settings   enable row level security;

drop policy if exists "anon_all" on public.schools;
drop policy if exists "anon_all" on public.profiles;
drop policy if exists "anon_all" on public.monthly_progress;
drop policy if exists "anon_all" on public.content_points;
drop policy if exists "anon_all" on public.feedback;
drop policy if exists "anon_all" on public.rewards;
drop policy if exists "anon_all" on public.volunteers;
drop policy if exists "anon_all" on public.admin_settings;

create policy "anon_all" on public.schools
  for all to anon using (true) with check (true);
create policy "anon_all" on public.profiles
  for all to anon using (true) with check (true);
create policy "anon_all" on public.monthly_progress
  for all to anon using (true) with check (true);
create policy "anon_all" on public.content_points
  for all to anon using (true) with check (true);
create policy "anon_all" on public.feedback
  for all to anon using (true) with check (true);
create policy "anon_all" on public.rewards
  for all to anon using (true) with check (true);
create policy "anon_all" on public.volunteers
  for all to anon using (true) with check (true);
create policy "anon_all" on public.admin_settings
  for all to anon using (true) with check (true);

grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;

-- Make sure the panel password row exists (does not overwrite yours)
insert into public.admin_settings (id, setting_key, setting_value)
values (1, 'volunteer_panel_password', 'change-this-panel-password')
on conflict (setting_key) do nothing;
