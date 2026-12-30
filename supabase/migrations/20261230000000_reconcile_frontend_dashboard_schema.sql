-- Align dashboard profile fields and player-roster storage with the frontend.
-- Safe to apply to projects that already have any of these columns or tables.

alter table public.agent_profiles
  add column if not exists agent_type text,
  add column if not exists facebook_url text,
  add column if not exists instagram_url text,
  add column if not exists twitter_url text,
  add column if not exists youtube_url text,
  add column if not exists tiktok_url text,
  add column if not exists website_url text;

alter table public.academy_profiles
  add column if not exists facebook_url text,
  add column if not exists instagram_url text,
  add column if not exists twitter_url text,
  add column if not exists youtube_url text,
  add column if not exists tiktok_url text,
  add column if not exists website_url text;

alter table public.coach_profiles
  add column if not exists facebook_url text,
  add column if not exists instagram_url text,
  add column if not exists twitter_url text,
  add column if not exists youtube_url text,
  add column if not exists tiktok_url text,
  add column if not exists website_url text;

grant select (agent_type, facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url)
  on public.agent_profiles to anon, authenticated;
grant update (agent_type, facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url)
  on public.agent_profiles to authenticated;
grant select (facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url)
  on public.academy_profiles, public.coach_profiles to anon, authenticated;
grant update (facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url)
  on public.academy_profiles, public.coach_profiles to authenticated;

alter table public.applications
  add column if not exists applicant_user_id uuid references public.profiles(id) on delete cascade,
  add column if not exists applied_at timestamptz not null default now();

alter table public.applications
  drop constraint if exists applications_status_check,
  drop constraint if exists applications_status_allowed;
alter table public.applications
  add constraint applications_status_allowed
  check (status in ('pending', 'shortlisted', 'hired', 'accepted', 'rejected'));

create index if not exists applications_applicant_user_idx
  on public.applications (applicant_user_id, status);

alter table public.agent_recommendations
  add column if not exists recommended_to_type text not null default 'agent';

alter table public.agent_recommendations
  drop constraint if exists agent_recommendations_recommended_to_type_check,
  drop constraint if exists agent_recommendations_target_check;
alter table public.agent_recommendations
  add constraint agent_recommendations_recommended_to_type_check
  check (recommended_to_type in ('agent', 'academy', 'club')),
  add constraint agent_recommendations_target_check
  check (
    (recommended_to_type = 'agent' and agent_profile_id is not null and academy_profile_id is null)
    or (recommended_to_type = 'academy' and agent_profile_id is null and academy_profile_id is not null)
    or (
      recommended_to_type = 'club'
      and agent_profile_id is null
      and academy_profile_id is null
      and nullif(trim(recommended_to_name), '') is not null
    )
  );

drop policy if exists "recommendations owner insert" on public.agent_recommendations;
create policy "recommendations owner insert" on public.agent_recommendations
  for insert to authenticated
  with check (
    recommender_user_id = (select auth.uid())
    and public.current_user_is_verified()
    and (
      (recommended_to_type = 'agent' and agent_profile_id is not null and academy_profile_id is null)
      or (recommended_to_type = 'academy' and agent_profile_id is null and academy_profile_id is not null)
      or (
        recommended_to_type = 'club'
        and agent_profile_id is null
        and academy_profile_id is null
        and nullif(trim(recommended_to_name), '') is not null
      )
    )
    and exists (
      select 1 from public.profiles
      where id = (select auth.uid()) and role in ('coach','sports_analyst')
    )
  );

create table if not exists public.player_rosters (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text,
  is_private boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.roster_members (
  id uuid primary key default gen_random_uuid(),
  roster_id uuid not null references public.player_rosters(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  notes text not null default '',
  added_at timestamptz not null default now(),
  unique (roster_id, player_id)
);

create table if not exists public.roster_media (
  id uuid primary key default gen_random_uuid(),
  roster_id uuid not null references public.player_rosters(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id) on delete cascade,
  player_id uuid references public.players(id) on delete set null,
  asset_type text not null,
  url text not null,
  title text,
  created_at timestamptz not null default now()
);

alter table public.player_rosters enable row level security;
alter table public.roster_members enable row level security;
alter table public.roster_media enable row level security;

grant select, insert, update, delete on public.player_rosters, public.roster_members, public.roster_media
  to authenticated;

drop policy if exists "player rosters owner access" on public.player_rosters;
create policy "player rosters owner access" on public.player_rosters
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "roster members owner access" on public.roster_members;
create policy "roster members owner access" on public.roster_members
  for all to authenticated
  using (exists (
    select 1 from public.player_rosters
    where player_rosters.id = roster_id and player_rosters.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.player_rosters
    where player_rosters.id = roster_id and player_rosters.owner_id = (select auth.uid())
  ));

drop policy if exists "roster media owner access" on public.roster_media;
create policy "roster media owner access" on public.roster_media
  for all to authenticated
  using (exists (
    select 1 from public.player_rosters
    where player_rosters.id = roster_id and player_rosters.owner_id = (select auth.uid())
  ))
  with check (
    uploaded_by = (select auth.uid())
    and exists (
      select 1 from public.player_rosters
      where player_rosters.id = roster_id and player_rosters.owner_id = (select auth.uid())
    )
  );

notify pgrst, 'reload schema';
