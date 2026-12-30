-- =============================================================================
-- SportBridge — DEFINITIVE RLS FIX v2 (schema-accurate)
-- Fixes ALL "permission denied for table X" errors.
-- Column names verified against the live schema.sql.
--
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
--
-- Safe to re-run (uses DROP IF EXISTS before each CREATE POLICY).
-- =============================================================================

-- ── Fix admin helper to use the protected database role, not user_metadata ───
CREATE OR REPLACE FUNCTION public.current_user_is_admin()
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND role IN ('super_admin', 'admin')
      AND status = 'active'
  );
$$;
REVOKE ALL ON FUNCTION public.current_user_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO authenticated;

-- =============================================================================
-- 1. PROFILES
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
REVOKE ALL ON public.profiles FROM PUBLIC, anon;
GRANT SELECT (
  id, full_name, role, verification_status, status, avatar_path, agent_type,
  leagues, sub_roles, country, city
) ON public.profiles TO anon;

DROP POLICY IF EXISTS "profiles owner read"    ON public.profiles;
DROP POLICY IF EXISTS "profiles admin read"    ON public.profiles;
DROP POLICY IF EXISTS "profiles public read"   ON public.profiles;
DROP POLICY IF EXISTS "profiles: owner update" ON public.profiles;
DROP POLICY IF EXISTS "profiles: admin update" ON public.profiles;
DROP POLICY IF EXISTS "profiles: insert own"   ON public.profiles;

CREATE POLICY "profiles owner read"    ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "profiles admin read"    ON public.profiles FOR SELECT TO authenticated USING (public.current_user_is_admin());
CREATE POLICY "profiles public read"   ON public.profiles FOR SELECT TO anon, authenticated USING (status = 'active');
CREATE POLICY "profiles: owner update" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "profiles: admin update" ON public.profiles FOR UPDATE TO authenticated USING (public.current_user_is_admin());
CREATE POLICY "profiles: insert own"   ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

-- =============================================================================
-- 2. PLAYERS  (is_public + status columns confirmed in schema)
-- =============================================================================
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.players TO authenticated;
GRANT SELECT ON public.players TO anon;

DROP POLICY IF EXISTS "players: public read"  ON public.players;
DROP POLICY IF EXISTS "players: owner read"   ON public.players;
DROP POLICY IF EXISTS "players: admin read"   ON public.players;
DROP POLICY IF EXISTS "players: owner insert" ON public.players;
DROP POLICY IF EXISTS "players: owner update" ON public.players;
DROP POLICY IF EXISTS "players: admin update" ON public.players;

CREATE POLICY "players: public read"  ON public.players FOR SELECT TO anon, authenticated USING (is_public = TRUE AND status = 'active');
CREATE POLICY "players: owner read"   ON public.players FOR SELECT TO authenticated USING (profile_id = auth.uid());
CREATE POLICY "players: admin read"   ON public.players FOR SELECT TO authenticated USING (public.current_user_is_admin());
CREATE POLICY "players: owner insert" ON public.players FOR INSERT TO authenticated WITH CHECK (profile_id = auth.uid());
CREATE POLICY "players: owner update" ON public.players FOR UPDATE TO authenticated USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());
CREATE POLICY "players: admin update" ON public.players FOR UPDATE TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 3. COACH_PROFILES  (is_public confirmed in schema)
-- =============================================================================
ALTER TABLE public.coach_profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.coach_profiles TO authenticated;
GRANT SELECT ON public.coach_profiles TO anon;

DROP POLICY IF EXISTS "coach_profiles: public read"  ON public.coach_profiles;
DROP POLICY IF EXISTS "coach_profiles: owner read"   ON public.coach_profiles;
DROP POLICY IF EXISTS "coach_profiles: owner insert" ON public.coach_profiles;
DROP POLICY IF EXISTS "coach_profiles: owner update" ON public.coach_profiles;
DROP POLICY IF EXISTS "coach_profiles: admin all"    ON public.coach_profiles;

CREATE POLICY "coach_profiles: public read"  ON public.coach_profiles FOR SELECT TO anon, authenticated USING (is_public = TRUE);
CREATE POLICY "coach_profiles: owner read"   ON public.coach_profiles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "coach_profiles: owner insert" ON public.coach_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "coach_profiles: owner update" ON public.coach_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "coach_profiles: admin all"    ON public.coach_profiles FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 4. AGENT_PROFILES  (is_public confirmed in schema)
-- =============================================================================
ALTER TABLE public.agent_profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.agent_profiles TO authenticated;
GRANT SELECT ON public.agent_profiles TO anon;

DROP POLICY IF EXISTS "agent_profiles: public read"  ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles: owner read"   ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles: owner insert" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles: owner update" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles: admin all"    ON public.agent_profiles;

CREATE POLICY "agent_profiles: public read"  ON public.agent_profiles FOR SELECT TO anon, authenticated USING (is_public = TRUE);
CREATE POLICY "agent_profiles: owner read"   ON public.agent_profiles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "agent_profiles: owner insert" ON public.agent_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "agent_profiles: owner update" ON public.agent_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "agent_profiles: admin all"    ON public.agent_profiles FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 5. CLUBS  (uses `status` NOT `is_public` — schema confirmed)
-- =============================================================================
ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.clubs TO authenticated;
GRANT SELECT ON public.clubs TO anon;

DROP POLICY IF EXISTS "clubs: public read"  ON public.clubs;
DROP POLICY IF EXISTS "clubs: owner read"   ON public.clubs;
DROP POLICY IF EXISTS "clubs: owner insert" ON public.clubs;
DROP POLICY IF EXISTS "clubs: owner update" ON public.clubs;
DROP POLICY IF EXISTS "clubs: admin all"    ON public.clubs;

CREATE POLICY "clubs: public read"  ON public.clubs FOR SELECT TO anon, authenticated USING (status = 'active');
CREATE POLICY "clubs: owner read"   ON public.clubs FOR SELECT TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "clubs: owner insert" ON public.clubs FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "clubs: owner update" ON public.clubs FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "clubs: admin all"    ON public.clubs FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 6. ACADEMY_PROFILES  (public rows must belong to an active, public club)
-- =============================================================================
ALTER TABLE public.academy_profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.academy_profiles TO authenticated;
GRANT SELECT ON public.academy_profiles TO anon;

DROP POLICY IF EXISTS "academy_profiles: read"       ON public.academy_profiles;
DROP POLICY IF EXISTS "academy_profiles: owner read" ON public.academy_profiles;
DROP POLICY IF EXISTS "academy_profiles: anonymous read boundary" ON public.academy_profiles;
DROP POLICY IF EXISTS "academy_profiles: authenticated read boundary" ON public.academy_profiles;
DROP POLICY IF EXISTS "academy_profiles: owner insert" ON public.academy_profiles;
DROP POLICY IF EXISTS "academy_profiles: owner update" ON public.academy_profiles;
DROP POLICY IF EXISTS "academy_profiles: admin all"    ON public.academy_profiles;

REVOKE ALL ON public.academy_profiles FROM PUBLIC, anon;
GRANT SELECT (id, user_id, club_id, country, state, year_founded, sports, leagues, languages)
  ON public.academy_profiles TO anon;

CREATE POLICY "academy_profiles: read" ON public.academy_profiles
  FOR SELECT TO anon, authenticated
  USING (
    club_id IS NOT NULL
    AND public.profile_is_active(user_id)
    AND EXISTS (
      SELECT 1 FROM public.clubs
      WHERE clubs.id = academy_profiles.club_id AND clubs.status = 'active'
    )
  );
CREATE POLICY "academy_profiles: anonymous read boundary" ON public.academy_profiles
  AS RESTRICTIVE FOR SELECT TO anon
  USING (
    club_id IS NOT NULL
    AND public.profile_is_active(user_id)
    AND EXISTS (
      SELECT 1 FROM public.clubs
      WHERE clubs.id = academy_profiles.club_id AND clubs.status = 'active'
    )
  );
CREATE POLICY "academy_profiles: authenticated read boundary" ON public.academy_profiles
  AS RESTRICTIVE FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.current_user_is_admin()
    OR (
      club_id IS NOT NULL
      AND public.profile_is_active(user_id)
      AND EXISTS (
        SELECT 1 FROM public.clubs
        WHERE clubs.id = academy_profiles.club_id AND clubs.status = 'active'
      )
    )
  );
CREATE POLICY "academy_profiles: owner read" ON public.academy_profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "academy_profiles: owner insert" ON public.academy_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "academy_profiles: owner update" ON public.academy_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "academy_profiles: admin all"    ON public.academy_profiles FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 7. PLAYER_HISTORY
-- =============================================================================
ALTER TABLE public.player_history ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.player_history TO authenticated;

DROP POLICY IF EXISTS "player_history: read"      ON public.player_history;
DROP POLICY IF EXISTS "player_history: owner all" ON public.player_history;
DROP POLICY IF EXISTS "player_history: admin all" ON public.player_history;

CREATE POLICY "player_history: read" ON public.player_history
  FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.is_public = TRUE OR p.profile_id = auth.uid())));

CREATE POLICY "player_history: owner all" ON public.player_history
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.profile_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.profile_id = auth.uid()));

CREATE POLICY "player_history: admin all" ON public.player_history
  FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 8. PLAYER_PRIVATE
-- =============================================================================
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='player_private' AND table_schema='public') THEN
    EXECUTE 'ALTER TABLE public.player_private ENABLE ROW LEVEL SECURITY';
    EXECUTE 'GRANT SELECT, INSERT, UPDATE ON public.player_private TO authenticated';
    EXECUTE 'DROP POLICY IF EXISTS "player_private: owner all" ON public.player_private';
    EXECUTE $p$CREATE POLICY "player_private: owner all" ON public.player_private FOR ALL TO authenticated
      USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.profile_id = auth.uid()))
      WITH CHECK (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.profile_id = auth.uid()))$p$;
    EXECUTE 'DROP POLICY IF EXISTS "player_private: admin all" ON public.player_private';
    EXECUTE $p$CREATE POLICY "player_private: admin all" ON public.player_private
      FOR ALL TO authenticated USING (public.current_user_is_admin())$p$;
  END IF;
END $$;

-- =============================================================================
-- 9. MEDIA_ASSETS  (uses `visibility` column NOT `is_public` — schema confirmed)
-- =============================================================================
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_assets TO authenticated;
GRANT SELECT ON public.media_assets TO anon;

DROP POLICY IF EXISTS "media_assets: public read" ON public.media_assets;
DROP POLICY IF EXISTS "media_assets: owner all"   ON public.media_assets;
DROP POLICY IF EXISTS "media_assets: admin all"   ON public.media_assets;

CREATE POLICY "media_assets: public read" ON public.media_assets FOR SELECT TO anon, authenticated
  USING (
    visibility = 'public'
    AND asset_type <> 'document'
    AND (
      (player_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.players
        WHERE players.id = media_assets.player_id
          AND players.is_public = TRUE
          AND players.status = 'active'
      ))
      OR (feed_post_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.feed_posts
        WHERE feed_posts.id = media_assets.feed_post_id
          AND feed_posts.visibility = 'public'
          AND feed_posts.status = 'published'
      ))
    )
  );
CREATE POLICY "media_assets: owner all"   ON public.media_assets FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "media_assets: admin all"   ON public.media_assets FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 10. VERIFICATION_REQUESTS
-- =============================================================================
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.verification_requests TO authenticated;

DROP POLICY IF EXISTS "verif_req: owner insert" ON public.verification_requests;
DROP POLICY IF EXISTS "verif_req: owner read"   ON public.verification_requests;
DROP POLICY IF EXISTS "verif_req: admin all"    ON public.verification_requests;

CREATE POLICY "verif_req: owner insert" ON public.verification_requests FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "verif_req: owner read"   ON public.verification_requests FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "verif_req: admin all"    ON public.verification_requests FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 11. WATCHLISTS  (column is owner_id — schema confirmed)
-- =============================================================================
ALTER TABLE public.watchlists ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON public.watchlists TO authenticated;

DROP POLICY IF EXISTS "watchlists: owner all"  ON public.watchlists;
DROP POLICY IF EXISTS "watchlists: count read" ON public.watchlists;

CREATE POLICY "watchlists: owner all"  ON public.watchlists FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "watchlists: count read" ON public.watchlists FOR SELECT TO authenticated USING (TRUE);

-- =============================================================================
-- 12. ACCESS_REQUESTS  (column is agent_user_id — schema confirmed)
-- =============================================================================
ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.access_requests TO authenticated;

DROP POLICY IF EXISTS "access_req: parties read"   ON public.access_requests;
DROP POLICY IF EXISTS "access_req: insert"         ON public.access_requests;
DROP POLICY IF EXISTS "access_req: parties update" ON public.access_requests;
DROP POLICY IF EXISTS "access_req: admin all"      ON public.access_requests;

CREATE POLICY "access_req: parties read" ON public.access_requests FOR SELECT TO authenticated
  USING (agent_user_id = auth.uid()
    OR player_id IN (SELECT id FROM public.players WHERE profile_id = auth.uid())
    OR academy_id IN (SELECT id FROM public.academy_profiles WHERE user_id = auth.uid())
    OR public.current_user_is_admin());

CREATE POLICY "access_req: insert" ON public.access_requests FOR INSERT TO authenticated WITH CHECK (agent_user_id = auth.uid());

CREATE POLICY "access_req: parties update" ON public.access_requests FOR UPDATE TO authenticated
  USING (agent_user_id = auth.uid()
    OR player_id IN (SELECT id FROM public.players WHERE profile_id = auth.uid())
    OR academy_id IN (SELECT id FROM public.academy_profiles WHERE user_id = auth.uid())
    OR public.current_user_is_admin());

CREATE POLICY "access_req: admin all" ON public.access_requests FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 13. NOTIFICATIONS
-- =============================================================================
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.notifications TO authenticated;

DROP POLICY IF EXISTS "notifications: owner read"   ON public.notifications;
DROP POLICY IF EXISTS "notifications: owner update" ON public.notifications;
DROP POLICY IF EXISTS "notifications: insert"       ON public.notifications;
DROP POLICY IF EXISTS "notifications: admin all"    ON public.notifications;

CREATE POLICY "notifications: owner read"   ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "notifications: owner update" ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "notifications: insert"       ON public.notifications FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "notifications: admin all"    ON public.notifications FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 14. FEED_POSTS  (uses `visibility` and `status` — schema confirmed)
-- =============================================================================
ALTER TABLE public.feed_posts ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.feed_posts TO authenticated;
GRANT SELECT ON public.feed_posts TO anon;

DROP POLICY IF EXISTS "feed_posts: public read" ON public.feed_posts;
DROP POLICY IF EXISTS "feed_posts: owner all"   ON public.feed_posts;
DROP POLICY IF EXISTS "feed_posts: admin all"   ON public.feed_posts;

CREATE POLICY "feed_posts: public read" ON public.feed_posts FOR SELECT TO anon, authenticated USING (status = 'published' AND visibility = 'public');
CREATE POLICY "feed_posts: owner all"   ON public.feed_posts FOR ALL TO authenticated USING (author_id = auth.uid()) WITH CHECK (author_id = auth.uid());
CREATE POLICY "feed_posts: admin all"   ON public.feed_posts FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 15. POST_COMMENTS + POST_LIKES
-- =============================================================================
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.post_comments TO authenticated;
GRANT SELECT ON public.post_comments TO anon;

DROP POLICY IF EXISTS "post_comments: read"      ON public.post_comments;
DROP POLICY IF EXISTS "post_comments: owner all" ON public.post_comments;
DROP POLICY IF EXISTS "post_comments: admin all" ON public.post_comments;

CREATE POLICY "post_comments: read"      ON public.post_comments FOR SELECT TO anon, authenticated USING (deleted_at IS NULL);
CREATE POLICY "post_comments: owner all" ON public.post_comments FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "post_comments: admin all" ON public.post_comments FOR ALL TO authenticated USING (public.current_user_is_admin());

ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON public.post_likes TO authenticated;
GRANT SELECT ON public.post_likes TO anon;

DROP POLICY IF EXISTS "post_likes: read"      ON public.post_likes;
DROP POLICY IF EXISTS "post_likes: owner all" ON public.post_likes;

CREATE POLICY "post_likes: read"      ON public.post_likes FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "post_likes: owner all" ON public.post_likes FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- =============================================================================
-- 16. CONVERSATIONS + MESSAGES
-- =============================================================================
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.conversations TO authenticated;

DROP POLICY IF EXISTS "conversations: parties read"   ON public.conversations;
DROP POLICY IF EXISTS "conversations: parties insert" ON public.conversations;
DROP POLICY IF EXISTS "conversations: parties update" ON public.conversations;
DROP POLICY IF EXISTS "conversations: admin all"      ON public.conversations;

CREATE POLICY "conversations: parties read"   ON public.conversations FOR SELECT TO authenticated USING (initiator_id = auth.uid() OR recipient_id = auth.uid());
CREATE POLICY "conversations: parties insert" ON public.conversations FOR INSERT TO authenticated WITH CHECK (initiator_id = auth.uid());
CREATE POLICY "conversations: parties update" ON public.conversations FOR UPDATE TO authenticated USING (initiator_id = auth.uid() OR recipient_id = auth.uid());
CREATE POLICY "conversations: admin all"      ON public.conversations FOR ALL TO authenticated USING (public.current_user_is_admin());

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.messages TO authenticated;

DROP POLICY IF EXISTS "messages: parties read"   ON public.messages;
DROP POLICY IF EXISTS "messages: sender insert"  ON public.messages;
DROP POLICY IF EXISTS "messages: recipient mark" ON public.messages;
DROP POLICY IF EXISTS "messages: admin all"      ON public.messages;

CREATE POLICY "messages: parties read" ON public.messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = conversation_id AND (c.initiator_id = auth.uid() OR c.recipient_id = auth.uid())));

CREATE POLICY "messages: sender insert"  ON public.messages FOR INSERT TO authenticated WITH CHECK (sender_id = auth.uid());
CREATE POLICY "messages: recipient mark" ON public.messages FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = conversation_id AND (c.initiator_id = auth.uid() OR c.recipient_id = auth.uid())));
CREATE POLICY "messages: admin all"      ON public.messages FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 17. JOBS
-- =============================================================================
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.jobs TO authenticated;
GRANT SELECT ON public.jobs TO anon;

DROP POLICY IF EXISTS "jobs: public read"  ON public.jobs;
DROP POLICY IF EXISTS "jobs: owner insert" ON public.jobs;
DROP POLICY IF EXISTS "jobs: owner update" ON public.jobs;
DROP POLICY IF EXISTS "jobs: admin all"    ON public.jobs;

CREATE POLICY "jobs: public read"  ON public.jobs FOR SELECT TO anon, authenticated USING (status = 'open');
CREATE POLICY "jobs: owner insert" ON public.jobs FOR INSERT TO authenticated WITH CHECK (posted_by = auth.uid());
CREATE POLICY "jobs: owner update" ON public.jobs FOR UPDATE TO authenticated USING (posted_by = auth.uid());
CREATE POLICY "jobs: admin all"    ON public.jobs FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 18. OPPORTUNITIES  (TryoutForm)
-- =============================================================================
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='opportunities' AND table_schema='public') THEN
    EXECUTE 'ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY';
    EXECUTE 'GRANT SELECT, INSERT, UPDATE ON public.opportunities TO authenticated';
    EXECUTE 'GRANT SELECT ON public.opportunities TO anon';
    EXECUTE 'DROP POLICY IF EXISTS "opportunities: public read"  ON public.opportunities';
    EXECUTE 'DROP POLICY IF EXISTS "opportunities: owner insert" ON public.opportunities';
    EXECUTE 'DROP POLICY IF EXISTS "opportunities: owner update" ON public.opportunities';
    EXECUTE 'DROP POLICY IF EXISTS "opportunities: admin all"    ON public.opportunities';
    EXECUTE $p$CREATE POLICY "opportunities: public read"  ON public.opportunities FOR SELECT TO anon, authenticated USING (status = 'open')$p$;
    EXECUTE $p$CREATE POLICY "opportunities: owner insert" ON public.opportunities FOR INSERT TO authenticated WITH CHECK (posted_by = auth.uid())$p$;
    EXECUTE $p$CREATE POLICY "opportunities: owner update" ON public.opportunities FOR UPDATE TO authenticated USING (posted_by = auth.uid())$p$;
    EXECUTE $p$CREATE POLICY "opportunities: admin all"    ON public.opportunities FOR ALL TO authenticated USING (public.current_user_is_admin())$p$;
  END IF;
END $$;

-- =============================================================================
-- 19. APPLICATIONS
-- =============================================================================
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.applications TO authenticated;

DROP POLICY IF EXISTS "applications: parties read" ON public.applications;
DROP POLICY IF EXISTS "applications: insert"       ON public.applications;

CREATE POLICY "applications: parties read" ON public.applications FOR SELECT TO authenticated
  USING (applicant_user_id = auth.uid()
    OR player_id IN (SELECT id FROM public.players WHERE profile_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.jobs j WHERE j.id = job_id AND j.posted_by = auth.uid())
    OR public.current_user_is_admin());

CREATE POLICY "applications: insert" ON public.applications FOR INSERT TO authenticated WITH CHECK (applicant_user_id = auth.uid());

-- =============================================================================
-- 20. AGENT_RECOMMENDATIONS  (recommender_user_id — schema confirmed)
-- =============================================================================
ALTER TABLE public.agent_recommendations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.agent_recommendations TO authenticated;

DROP POLICY IF EXISTS "agent_rec: parties read" ON public.agent_recommendations;
DROP POLICY IF EXISTS "agent_rec: insert"       ON public.agent_recommendations;

CREATE POLICY "agent_rec: parties read" ON public.agent_recommendations FOR SELECT TO authenticated
  USING (recommender_user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.agent_profiles ap WHERE ap.id = agent_profile_id AND ap.user_id = auth.uid())
    OR public.current_user_is_admin());

CREATE POLICY "agent_rec: insert" ON public.agent_recommendations FOR INSERT TO authenticated WITH CHECK (recommender_user_id = auth.uid());

-- =============================================================================
-- 21. REPORTS
-- =============================================================================
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.reports TO authenticated;

DROP POLICY IF EXISTS "reports: reporter read"   ON public.reports;
DROP POLICY IF EXISTS "reports: reporter insert" ON public.reports;
DROP POLICY IF EXISTS "reports: admin update"    ON public.reports;

CREATE POLICY "reports: reporter read"   ON public.reports FOR SELECT TO authenticated USING (reporter_id = auth.uid() OR public.current_user_is_admin());
CREATE POLICY "reports: reporter insert" ON public.reports FOR INSERT TO authenticated WITH CHECK (reporter_id = auth.uid());
CREATE POLICY "reports: admin update"    ON public.reports FOR UPDATE TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 22. SECURITY_EVENTS
-- =============================================================================
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;
GRANT INSERT, SELECT, UPDATE ON public.security_events TO authenticated;

DROP POLICY IF EXISTS "security_events: insert"    ON public.security_events;
DROP POLICY IF EXISTS "security_events: admin all" ON public.security_events;

CREATE POLICY "security_events: insert"    ON public.security_events FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "security_events: admin all" ON public.security_events FOR ALL TO authenticated USING (public.current_user_is_admin());

-- =============================================================================
-- 23. AI_SCOUT_REPORTS
-- =============================================================================
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='ai_scout_reports' AND table_schema='public') THEN
    EXECUTE 'ALTER TABLE public.ai_scout_reports ENABLE ROW LEVEL SECURITY';
    EXECUTE 'GRANT SELECT, INSERT, UPDATE ON public.ai_scout_reports TO authenticated';
    EXECUTE 'DROP POLICY IF EXISTS "ai_scout: scouted_by read" ON public.ai_scout_reports';
    EXECUTE $p$CREATE POLICY "ai_scout: scouted_by read" ON public.ai_scout_reports FOR SELECT TO authenticated
      USING (scouted_by_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.players p
          WHERE p.id = player_id
            AND p.profile_id = auth.uid()
            AND ai_scout_reports.is_public = TRUE
        )
        OR public.current_user_is_admin())$p$;
    EXECUTE 'DROP POLICY IF EXISTS "ai_scout: insert" ON public.ai_scout_reports';
    EXECUTE $p$CREATE POLICY "ai_scout: insert" ON public.ai_scout_reports FOR INSERT TO authenticated WITH CHECK (scouted_by_id = auth.uid())$p$;
    EXECUTE 'DROP POLICY IF EXISTS "ai_scout: admin update" ON public.ai_scout_reports';
    EXECUTE $p$CREATE POLICY "ai_scout: admin update" ON public.ai_scout_reports FOR UPDATE TO authenticated USING (public.current_user_is_admin())$p$;
  END IF;
END $$;

-- =============================================================================
-- 24. UPLOADS
-- =============================================================================
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='uploads' AND table_schema='public') THEN
    EXECUTE 'ALTER TABLE public.uploads ENABLE ROW LEVEL SECURITY';
    EXECUTE 'GRANT SELECT, INSERT ON public.uploads TO authenticated';
    EXECUTE 'DROP POLICY IF EXISTS "uploads: owner all"  ON public.uploads';
    EXECUTE 'DROP POLICY IF EXISTS "uploads: admin read" ON public.uploads';
    EXECUTE $p$CREATE POLICY "uploads: owner all"  ON public.uploads FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid())$p$;
    EXECUTE $p$CREATE POLICY "uploads: admin read" ON public.uploads FOR SELECT TO authenticated USING (public.current_user_is_admin())$p$;
  END IF;
END $$;

-- =============================================================================
-- 25. STORAGE BUCKETS
-- =============================================================================

-- Public media
INSERT INTO storage.buckets (id, name, public) VALUES ('public-media', 'public-media', TRUE)
  ON CONFLICT (id) DO UPDATE SET public = TRUE;

DROP POLICY IF EXISTS "public-media: public read"           ON storage.objects;
DROP POLICY IF EXISTS "public-media: authenticated upload"  ON storage.objects;
DROP POLICY IF EXISTS "public-media: owner update"          ON storage.objects;
DROP POLICY IF EXISTS "public-media: owner delete"          ON storage.objects;

CREATE POLICY "public-media: public read"          ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'public-media');
CREATE POLICY "public-media: authenticated upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'public-media');
CREATE POLICY "public-media: owner update"         ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'public-media' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "public-media: owner delete"         ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'public-media' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Private documents
INSERT INTO storage.buckets (id, name, public) VALUES ('private-documents', 'private-documents', FALSE)
  ON CONFLICT (id) DO UPDATE SET public = FALSE;

DROP POLICY IF EXISTS "private-documents: owner upload" ON storage.objects;
DROP POLICY IF EXISTS "private-documents: owner read"   ON storage.objects;
DROP POLICY IF EXISTS "private-documents: admin read"   ON storage.objects;

CREATE POLICY "private-documents: owner upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'private-documents');
CREATE POLICY "private-documents: owner read"   ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'private-documents' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "private-documents: admin read"   ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'private-documents' AND public.current_user_is_admin());

-- Verification docs
INSERT INTO storage.buckets (id, name, public) VALUES ('verification-docs', 'verification-docs', FALSE)
  ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "verification-docs: owner upload" ON storage.objects;
DROP POLICY IF EXISTS "verification-docs: owner read"   ON storage.objects;
DROP POLICY IF EXISTS "verification-docs: admin read"   ON storage.objects;

CREATE POLICY "verification-docs: owner upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'verification-docs');
CREATE POLICY "verification-docs: owner read"   ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'verification-docs' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "verification-docs: admin read"   ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'verification-docs' AND public.current_user_is_admin());

-- =============================================================================
-- CONFIRMATION — shows all policies applied, grouped by table
-- =============================================================================
SELECT
  tablename,
  COUNT(*) AS policies,
  STRING_AGG(cmd || ':' || policyname, ' | ' ORDER BY cmd) AS summary
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'players','coach_profiles','agent_profiles','clubs','academy_profiles',
    'player_history','media_assets','verification_requests','notifications',
    'feed_posts','post_comments','post_likes','conversations','messages',
    'jobs','applications','agent_recommendations','reports',
    'security_events','watchlists','access_requests','profiles'
  )
GROUP BY tablename
ORDER BY tablename;
