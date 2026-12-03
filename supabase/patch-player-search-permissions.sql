-- =============================================================================
-- SportBridge — Fix Player Search Permissions
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- ─── players table ───────────────────────────────────────────────────────────
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "players: public read"  ON public.players;
DROP POLICY IF EXISTS "players: own row"      ON public.players;
DROP POLICY IF EXISTS "players: admin all"    ON public.players;

-- Anyone can search/view players
CREATE POLICY "players: public read" ON public.players
  FOR SELECT USING (true);

-- Players can update their own row
CREATE POLICY "players: own row" ON public.players
  FOR ALL TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- Admins can do everything
CREATE POLICY "players: admin all" ON public.players
  FOR ALL TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('super_admin', 'admin')
    OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('super_admin', 'admin')
  );

-- ─── coach_profiles table ─────────────────────────────────────────────────────
ALTER TABLE public.coach_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "coaches: public read" ON public.coach_profiles;
DROP POLICY IF EXISTS "coaches: own row"     ON public.coach_profiles;
DROP POLICY IF EXISTS "coaches: admin all"   ON public.coach_profiles;

CREATE POLICY "coaches: public read" ON public.coach_profiles
  FOR SELECT USING (true);

CREATE POLICY "coaches: own row" ON public.coach_profiles
  FOR ALL TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "coaches: admin all" ON public.coach_profiles
  FOR ALL TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('super_admin', 'admin')
    OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('super_admin', 'admin')
  );

-- ─── agent_profiles table ─────────────────────────────────────────────────────
ALTER TABLE public.agent_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "agents: public read" ON public.agent_profiles;
DROP POLICY IF EXISTS "agents: own row"     ON public.agent_profiles;
DROP POLICY IF EXISTS "agents: admin all"   ON public.agent_profiles;

CREATE POLICY "agents: public read" ON public.agent_profiles
  FOR SELECT USING (true);

CREATE POLICY "agents: own row" ON public.agent_profiles
  FOR ALL TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "agents: admin all" ON public.agent_profiles
  FOR ALL TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('super_admin', 'admin')
    OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('super_admin', 'admin')
  );

-- ─── clubs table ──────────────────────────────────────────────────────────────
ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "clubs: public read" ON public.clubs;
DROP POLICY IF EXISTS "clubs: own row"     ON public.clubs;
DROP POLICY IF EXISTS "clubs: admin all"   ON public.clubs;

CREATE POLICY "clubs: public read" ON public.clubs
  FOR SELECT USING (true);

CREATE POLICY "clubs: own row" ON public.clubs
  FOR ALL TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "clubs: admin all" ON public.clubs
  FOR ALL TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('super_admin', 'admin')
    OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('super_admin', 'admin')
  );

-- ─── feed_posts table ─────────────────────────────────────────────────────────
ALTER TABLE public.feed_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "feed: public read" ON public.feed_posts;
DROP POLICY IF EXISTS "feed: own row"     ON public.feed_posts;
DROP POLICY IF EXISTS "feed: admin all"   ON public.feed_posts;

CREATE POLICY "feed: public read" ON public.feed_posts
  FOR SELECT USING (true);

CREATE POLICY "feed: own row" ON public.feed_posts
  FOR ALL TO authenticated
  USING (author_id = auth.uid())
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "feed: admin all" ON public.feed_posts
  FOR ALL TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('super_admin', 'admin')
    OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('super_admin', 'admin')
  );

-- ─── opportunities table ──────────────────────────────────────────────────────
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "opportunities: public read" ON public.opportunities;
DROP POLICY IF EXISTS "opportunities: own row"     ON public.opportunities;
DROP POLICY IF EXISTS "opportunities: admin all"   ON public.opportunities;

CREATE POLICY "opportunities: public read" ON public.opportunities
  FOR SELECT USING (true);

CREATE POLICY "opportunities: own row" ON public.opportunities
  FOR ALL TO authenticated
  USING (posted_by = auth.uid())
  WITH CHECK (posted_by = auth.uid());

CREATE POLICY "opportunities: admin all" ON public.opportunities
  FOR ALL TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('super_admin', 'admin')
    OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('super_admin', 'admin')
  );

-- ─── jobs table ───────────────────────────────────────────────────────────────
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "jobs: public read" ON public.jobs;
DROP POLICY IF EXISTS "jobs: own row"     ON public.jobs;
DROP POLICY IF EXISTS "jobs: admin all"   ON public.jobs;

CREATE POLICY "jobs: public read" ON public.jobs
  FOR SELECT USING (true);

CREATE POLICY "jobs: own row" ON public.jobs
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.clubs WHERE clubs.id = club_id AND clubs.owner_id = auth.uid()
  ));

CREATE POLICY "jobs: admin all" ON public.jobs
  FOR ALL TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('super_admin', 'admin')
    OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('super_admin', 'admin')
  );

-- ─── Verify all policies ──────────────────────────────────────────────────────
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE tablename IN ('players','coach_profiles','agent_profiles','clubs','feed_posts','opportunities','jobs')
ORDER BY tablename, policyname;
