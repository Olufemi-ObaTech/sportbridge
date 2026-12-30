-- =============================================================================
-- SportBridge — Fix Player Search Permissions
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================
BEGIN;

-- ─── players table ───────────────────────────────────────────────────────────
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "players: public read"  ON public.players;
DROP POLICY IF EXISTS "players: own row"      ON public.players;
DROP POLICY IF EXISTS "players: admin all"    ON public.players;

-- Player search is public only for profiles explicitly published and active.
CREATE POLICY "players: public read" ON public.players
  FOR SELECT TO anon, authenticated
  USING (is_public = TRUE AND status = 'active' AND public.profile_is_active(profile_id));

-- Restrictive policies prevent older permissive SELECT policies from widening
-- player-search access through PostgreSQL's permissive-policy OR behavior.
DROP POLICY IF EXISTS "players: search access boundary" ON public.players;
DROP POLICY IF EXISTS "players: anonymous search boundary" ON public.players;
DROP POLICY IF EXISTS "players: authenticated search boundary" ON public.players;
CREATE POLICY "players: anonymous search boundary" ON public.players
  AS RESTRICTIVE
  FOR SELECT TO anon
  USING (is_public = TRUE AND status = 'active' AND public.profile_is_active(profile_id));
CREATE POLICY "players: authenticated search boundary" ON public.players
  AS RESTRICTIVE
  FOR SELECT TO authenticated
  USING (
    (is_public = TRUE AND status = 'active' AND public.profile_is_active(profile_id))
    OR profile_id = auth.uid()
    OR public.current_user_is_admin()
  );

-- Players can update their own row
CREATE POLICY "players: own row" ON public.players
  FOR ALL TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- Admins can do everything
CREATE POLICY "players: admin all" ON public.players
  FOR ALL TO authenticated
  USING (public.current_user_is_admin())
  WITH CHECK (public.current_user_is_admin());

GRANT SELECT (
  id, display_name, position, age, country, nationality, region, availability,
  preferred_foot, foot, height_cm, current_club, age_group, stats,
  primary_photo_path, profile_id, created_at, views_count, is_public, status
) ON public.players TO anon, authenticated;

-- PlayerSearch reads verification status only for public player profiles.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles: public player verification" ON public.profiles;
CREATE POLICY "profiles: public player verification" ON public.profiles
  FOR SELECT TO anon, authenticated
  USING (EXISTS (
    SELECT 1
    FROM public.players
    WHERE players.profile_id = profiles.id
      AND players.is_public = TRUE
      AND players.status = 'active'
      AND public.profile_is_active(players.profile_id)
  ));
DROP POLICY IF EXISTS "profiles: player search access boundary" ON public.profiles;
DROP POLICY IF EXISTS "profiles: anonymous player search boundary" ON public.profiles;
DROP POLICY IF EXISTS "profiles: authenticated player search boundary" ON public.profiles;
CREATE POLICY "profiles: anonymous player search boundary" ON public.profiles
  AS RESTRICTIVE
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.players
      WHERE players.profile_id = profiles.id
        AND players.is_public = TRUE
        AND players.status = 'active'
        AND public.profile_is_active(players.profile_id)
    )
    OR EXISTS (
      SELECT 1 FROM public.coach_profiles
      WHERE coach_profiles.user_id = profiles.id
        AND coach_profiles.is_public = TRUE
        AND public.profile_is_active(coach_profiles.user_id)
    )
    OR EXISTS (
      SELECT 1 FROM public.agent_profiles
      WHERE agent_profiles.user_id = profiles.id
        AND agent_profiles.is_public = TRUE
        AND public.profile_is_active(agent_profiles.user_id)
    )
    OR EXISTS (
      SELECT 1 FROM public.clubs
      WHERE clubs.owner_id = profiles.id
        AND clubs.status = 'active'
    )
    OR EXISTS (
      SELECT 1 FROM public.academy_profiles
      JOIN public.clubs ON clubs.id = academy_profiles.club_id
      WHERE academy_profiles.user_id = profiles.id
        AND clubs.status = 'active'
        AND public.profile_is_active(academy_profiles.user_id)
    )
  );
CREATE POLICY "profiles: authenticated player search boundary" ON public.profiles
  AS RESTRICTIVE
  FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.current_user_is_admin()
    OR EXISTS (
      SELECT 1 FROM public.players
      WHERE players.profile_id = profiles.id
        AND players.is_public = TRUE
        AND players.status = 'active'
        AND public.profile_is_active(players.profile_id)
    )
    OR EXISTS (
      SELECT 1 FROM public.coach_profiles
      WHERE coach_profiles.user_id = profiles.id
        AND coach_profiles.is_public = TRUE
        AND public.profile_is_active(coach_profiles.user_id)
    )
    OR EXISTS (
      SELECT 1 FROM public.agent_profiles
      WHERE agent_profiles.user_id = profiles.id
        AND agent_profiles.is_public = TRUE
        AND public.profile_is_active(agent_profiles.user_id)
    )
    OR EXISTS (
      SELECT 1 FROM public.clubs
      WHERE clubs.owner_id = profiles.id
        AND clubs.status = 'active'
    )
    OR EXISTS (
      SELECT 1 FROM public.academy_profiles
      JOIN public.clubs ON clubs.id = academy_profiles.club_id
      WHERE academy_profiles.user_id = profiles.id
        AND clubs.status = 'active'
        AND public.profile_is_active(academy_profiles.user_id)
    )
  );
REVOKE SELECT ON public.profiles FROM PUBLIC, anon;
GRANT SELECT (
  id, full_name, role, verification_status, status, avatar_path, agent_type,
  leagues, sub_roles, country, city
) ON public.profiles TO anon, authenticated;

-- ─── coach_profiles table ─────────────────────────────────────────────────────
ALTER TABLE public.coach_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "coaches: public read" ON public.coach_profiles;
DROP POLICY IF EXISTS "coaches: own row"     ON public.coach_profiles;
DROP POLICY IF EXISTS "coaches: admin all"   ON public.coach_profiles;

CREATE POLICY "coaches: public read" ON public.coach_profiles
  FOR SELECT TO anon, authenticated
  USING (is_public = TRUE AND open_to_work = TRUE AND public.profile_is_active(user_id));

CREATE POLICY "coaches: own row" ON public.coach_profiles
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "coaches: admin all" ON public.coach_profiles
  FOR ALL TO authenticated
  USING (public.current_user_is_admin())
  WITH CHECK (public.current_user_is_admin());

-- ─── agent_profiles table ─────────────────────────────────────────────────────
ALTER TABLE public.agent_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "agents: public read" ON public.agent_profiles;
DROP POLICY IF EXISTS "agents: own row"     ON public.agent_profiles;
DROP POLICY IF EXISTS "agents: admin all"   ON public.agent_profiles;

CREATE POLICY "agents: public read" ON public.agent_profiles
  FOR SELECT TO anon, authenticated
  USING (is_public = TRUE AND public.profile_is_active(user_id));

CREATE POLICY "agents: own row" ON public.agent_profiles
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "agents: admin all" ON public.agent_profiles
  FOR ALL TO authenticated
  USING (public.current_user_is_admin())
  WITH CHECK (public.current_user_is_admin());

-- ─── clubs table ──────────────────────────────────────────────────────────────
ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "clubs: public read" ON public.clubs;
DROP POLICY IF EXISTS "clubs: own row"     ON public.clubs;
DROP POLICY IF EXISTS "clubs: admin all"   ON public.clubs;

CREATE POLICY "clubs: public read" ON public.clubs
  FOR SELECT TO anon, authenticated
  USING (status = 'active');

CREATE POLICY "clubs: own row" ON public.clubs
  FOR ALL TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "clubs: admin all" ON public.clubs
  FOR ALL TO authenticated
  USING (public.current_user_is_admin())
  WITH CHECK (public.current_user_is_admin());

-- ─── feed_posts table ─────────────────────────────────────────────────────────
ALTER TABLE public.feed_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "feed: public read" ON public.feed_posts;
DROP POLICY IF EXISTS "feed: own row"     ON public.feed_posts;
DROP POLICY IF EXISTS "feed: admin all"   ON public.feed_posts;

CREATE POLICY "feed: public read" ON public.feed_posts
  FOR SELECT TO anon, authenticated
  USING (visibility = 'public' AND status = 'published');

CREATE POLICY "feed: own row" ON public.feed_posts
  FOR ALL TO authenticated
  USING (author_id = auth.uid())
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "feed: admin all" ON public.feed_posts
  FOR ALL TO authenticated
  USING (public.current_user_is_admin())
  WITH CHECK (public.current_user_is_admin());

-- ─── opportunities table ──────────────────────────────────────────────────────
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "opportunities: public read" ON public.opportunities;
DROP POLICY IF EXISTS "opportunities: own row"     ON public.opportunities;
DROP POLICY IF EXISTS "opportunities: admin all"   ON public.opportunities;

CREATE POLICY "opportunities: public read" ON public.opportunities
  FOR SELECT TO anon, authenticated
  USING (status = 'open' AND is_fee_flagged = FALSE);

CREATE POLICY "opportunities: admin all" ON public.opportunities
  FOR ALL TO authenticated
  USING (public.current_user_is_admin())
  WITH CHECK (public.current_user_is_admin());

-- ─── jobs table ───────────────────────────────────────────────────────────────
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "jobs: public read" ON public.jobs;
DROP POLICY IF EXISTS "jobs: own row"     ON public.jobs;
DROP POLICY IF EXISTS "jobs: admin all"   ON public.jobs;

CREATE POLICY "jobs: public read" ON public.jobs
  FOR SELECT TO anon, authenticated
  USING (status = 'open' AND published_at <= now());

CREATE POLICY "jobs: admin all" ON public.jobs
  FOR ALL TO authenticated
  USING (public.current_user_is_admin())
  WITH CHECK (public.current_user_is_admin());

COMMIT;

-- ─── Verify all policies ──────────────────────────────────────────────────────
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE tablename IN ('players','profiles','coach_profiles','agent_profiles','clubs','feed_posts','opportunities','jobs')
ORDER BY tablename, policyname;
