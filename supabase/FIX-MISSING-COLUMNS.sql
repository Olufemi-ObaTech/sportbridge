-- =============================================================================
-- SportBridge — FIX-MISSING-COLUMNS.sql
-- Fixes:
--   1. agent_type column missing from agent_profiles (causes schema cache error)
--   2. Player search blocked (anon SELECT permission on players table)
--   3. Any other missing columns
--
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- SAFE TO RUN MULTIPLE TIMES
-- =============================================================================

-- ── 1. Add agent_type to agent_profiles ──────────────────────────────────────
ALTER TABLE public.agent_profiles
  ADD COLUMN IF NOT EXISTS agent_type text;

-- ── 2. Fix player search — grant anon SELECT on players ──────────────────────
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Full column grant for anon (player search on home page)
GRANT SELECT (
  id, profile_id, academy_id, display_name, position, secondary_position,
  age, country, nationality, region, availability, preferred_foot, foot,
  dominant_hand, height_cm, weight_kg, current_club, age_group, stats,
  primary_photo_path, is_public, status, created_at, views_count, bio,
  sport, gender, achievements, linkedin,
  facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url
) ON public.players TO anon;

-- Full grant for authenticated users
GRANT SELECT, INSERT, UPDATE (
  profile_id, academy_id, display_name, position, secondary_position, age,
  country, nationality, bio, is_public, sport, gender, foot, preferred_foot,
  dominant_hand, height_cm, weight_kg, current_club, achievements, linkedin,
  region, stats, updated_at, availability, age_group, primary_photo_path,
  facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url,
  views_count
) ON public.players TO authenticated;

GRANT UPDATE (views_count) ON public.players TO authenticated;

-- ── 3. Fix player RLS — allow anon to see public players ──────────────────────
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "players_select"        ON public.players;
DROP POLICY IF EXISTS "players_select_public" ON public.players;

CREATE POLICY "players_select" ON public.players
  FOR SELECT USING (
    is_public = true
    OR auth.uid() = profile_id
  );

DROP POLICY IF EXISTS "players_insert" ON public.players;
DROP POLICY IF EXISTS "players_update" ON public.players;

CREATE POLICY "players_insert" ON public.players
  FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "players_update" ON public.players
  FOR UPDATE USING (auth.uid() = profile_id);

-- ── 4. Also grant anon on public_profile_badges view ─────────────────────────
DROP VIEW IF EXISTS public.public_profile_badges CASCADE;

CREATE OR REPLACE VIEW public.public_profile_badges AS
SELECT
  p.id            AS profile_id,
  p.role,
  p.verification_status,
  p.verification_badge,
  p.status,
  p.sport
FROM public.profiles p
WHERE p.status = 'active';

GRANT SELECT ON public.public_profile_badges TO anon, authenticated;

-- ── 5. Add leagues/languages to academy_profiles if missing ───────────────────
ALTER TABLE public.academy_profiles
  ADD COLUMN IF NOT EXISTS leagues   text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS languages text[] NOT NULL DEFAULT '{}';

-- ── 6. Verify ─────────────────────────────────────────────────────────────────
SELECT
  'agent_type' AS column_name,
  data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'agent_profiles'
  AND column_name = 'agent_type'
UNION ALL
SELECT
  'players anon grants' AS column_name,
  COUNT(*)::text AS data_type
FROM information_schema.column_privileges
WHERE table_name = 'players'
  AND grantee = 'anon'
  AND privilege_type = 'SELECT';
