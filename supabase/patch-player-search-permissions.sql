-- Repair public player search without changing feed, job, or opportunity access.
-- Run after supabase/fix-all-dashboard-rls.sql so profile-policy dependencies
-- have the required column grants and RLS policies.
BEGIN;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.profile_is_active(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO authenticated;

ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "players: public read" ON public.players;
CREATE POLICY "players: public read" ON public.players
  FOR SELECT TO anon, authenticated
  USING (
    is_public = TRUE
    AND status = 'active'
    AND public.profile_is_active(profile_id)
  );

DROP POLICY IF EXISTS "players: anonymous search boundary" ON public.players;
CREATE POLICY "players: anonymous search boundary" ON public.players
  AS RESTRICTIVE
  FOR SELECT TO anon
  USING (
    is_public = TRUE
    AND status = 'active'
    AND public.profile_is_active(profile_id)
  );

DROP POLICY IF EXISTS "players: authenticated search boundary" ON public.players;
CREATE POLICY "players: authenticated search boundary" ON public.players
  AS RESTRICTIVE
  FOR SELECT TO authenticated
  USING (
    (
      is_public = TRUE
      AND status = 'active'
      AND public.profile_is_active(profile_id)
    )
    OR profile_id = (SELECT auth.uid())
    OR public.current_user_is_admin()
  );

DROP POLICY IF EXISTS "players: own row" ON public.players;
CREATE POLICY "players: own row" ON public.players
  FOR ALL TO authenticated
  USING (profile_id = (SELECT auth.uid()))
  WITH CHECK (profile_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "players: admin all" ON public.players;
CREATE POLICY "players: admin all" ON public.players
  FOR ALL TO authenticated
  USING (public.current_user_is_admin())
  WITH CHECK (public.current_user_is_admin());

GRANT SELECT (
  id, display_name, position, age, country, nationality, region, availability,
  preferred_foot, foot, height_cm, current_club, age_group, stats,
  primary_photo_path, profile_id, created_at, views_count, is_public, status
) ON public.players TO anon, authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles: public player verification" ON public.profiles;
CREATE POLICY "profiles: public player verification" ON public.profiles
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.players
      WHERE players.profile_id = profiles.id
        AND players.is_public = TRUE
        AND players.status = 'active'
        AND public.profile_is_active(players.profile_id)
    )
  );

DROP POLICY IF EXISTS "profiles: anonymous player search boundary" ON public.profiles;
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

DROP POLICY IF EXISTS "profiles: authenticated player search boundary" ON public.profiles;
CREATE POLICY "profiles: authenticated player search boundary" ON public.profiles
  AS RESTRICTIVE
  FOR SELECT TO authenticated
  USING (
    id = (SELECT auth.uid())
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

GRANT SELECT (
  id, full_name, role, verification_status, status, avatar_path, agent_type,
  leagues, sub_roles, country, city
) ON public.profiles TO anon, authenticated;

COMMIT;

SELECT
  has_column_privilege('anon', 'public.players', 'id', 'SELECT') AS anon_can_select_player_id,
  has_column_privilege('anon', 'public.players', 'stats', 'SELECT') AS anon_can_select_player_stats,
  has_column_privilege('anon', 'public.profiles', 'verification_status', 'SELECT') AS anon_can_select_verification_status,
  has_function_privilege('anon', 'public.profile_is_active(uuid)', 'EXECUTE') AS anon_can_check_active_profiles;

SELECT tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('players', 'profiles')
ORDER BY tablename, policyname;
