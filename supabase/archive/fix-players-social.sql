-- =============================================================================
-- Fix: add social media columns to players/coaches/agents + fix RLS permissions
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- Fixes: "permission denied for table players" when saving Social Media & Links
-- =============================================================================

-- ─── 1. Players: add social media columns ────────────────────────────────────
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS facebook_url  TEXT;
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS instagram_url TEXT;
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS twitter_url   TEXT;
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS youtube_url   TEXT;
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS tiktok_url    TEXT;
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS website_url   TEXT;

GRANT SELECT (facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url)
  ON public.players TO anon, authenticated;

GRANT UPDATE (facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url)
  ON public.players TO authenticated;

-- ─── 2. Coach profiles: add social media columns ─────────────────────────────
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS facebook_url  TEXT;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS instagram_url TEXT;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS twitter_url   TEXT;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS youtube_url   TEXT;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS tiktok_url    TEXT;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS website_url   TEXT;

GRANT SELECT (facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url)
  ON public.coach_profiles TO anon, authenticated;

GRANT UPDATE (facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url)
  ON public.coach_profiles TO authenticated;

-- ─── 3. Agent profiles: add social media columns ─────────────────────────────
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS facebook_url  TEXT;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS instagram_url TEXT;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS twitter_url   TEXT;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS youtube_url   TEXT;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS tiktok_url    TEXT;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS website_url   TEXT;

GRANT SELECT (facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url)
  ON public.agent_profiles TO anon, authenticated;

GRANT UPDATE (facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url)
  ON public.agent_profiles TO authenticated;

-- ─── 4. Fix players owner update policy (clean recreation) ───────────────────
DROP POLICY IF EXISTS "players owner update" ON public.players;
CREATE POLICY "players owner update" ON public.players
  FOR UPDATE TO authenticated
  USING (public.current_user_owns_player(id))
  WITH CHECK (
    public.current_user_owns_player(id)
    AND (
      academy_id IS NULL
      OR public.current_user_owns_academy(academy_id)
      OR public.current_user_is_admin()
    )
  );

-- ─── 5. Also fix GRANT on existing columns that may be missing ───────────────
-- Ensure profile_id and all core columns are grantable for the player owner
GRANT UPDATE (
  display_name, position, secondary_position, age, country, nationality,
  bio, is_public, sport, gender, foot, preferred_foot, dominant_hand,
  height_cm, weight_kg, current_club, achievements, achievements_data,
  linkedin, region, availability, age_group, stats, updated_at,
  facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url
) ON public.players TO authenticated;

-- ─── 6. Verify: show all social columns on each table ────────────────────────
SELECT table_name, column_name
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('players','coach_profiles','agent_profiles')
  AND column_name IN ('linkedin','facebook_url','instagram_url','twitter_url','youtube_url','tiktok_url','website_url')
ORDER BY table_name, column_name;
