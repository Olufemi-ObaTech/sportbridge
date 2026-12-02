-- =============================================================================
-- SportBridge — FIX-ALL-NOW.sql  (run this ONE file — covers everything)
-- https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- SAFE TO RE-RUN MULTIPLE TIMES
-- =============================================================================

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 1 · Admin helper functions (security-definer, no recursion)
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'super_admin'); $$;
REVOKE ALL ON FUNCTION public.is_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.current_user_is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = (SELECT auth.uid()) AND role = 'super_admin'); $$;
REVOKE ALL ON FUNCTION public.current_user_is_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 2 · profiles — admin sees ALL (fixes empty verification queue)
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update" ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete" ON public.profiles;
DROP POLICY IF EXISTS "profiles_admin"  ON public.profiles;

CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR status = 'active' OR public.is_admin());
CREATE POLICY "profiles_insert" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "profiles_delete" ON public.profiles
  FOR DELETE USING (auth.uid() = id OR public.is_admin());
GRANT ALL ON public.profiles TO authenticated;
GRANT SELECT ON public.profiles TO anon;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 3 · verification_requests
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "verif_req_own"   ON public.verification_requests;
DROP POLICY IF EXISTS "verif_req_admin" ON public.verification_requests;
CREATE POLICY "verif_req_own"   ON public.verification_requests FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "verif_req_admin" ON public.verification_requests FOR ALL USING (public.is_admin());
GRANT ALL ON public.verification_requests TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 4 · notifications
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "notifications_own"          ON public.notifications;
DROP POLICY IF EXISTS "notifications_insert_admin" ON public.notifications;
CREATE POLICY "notifications_own"          ON public.notifications FOR ALL    USING (auth.uid() = user_id);
CREATE POLICY "notifications_insert_admin" ON public.notifications FOR INSERT WITH CHECK (public.is_admin());
GRANT ALL ON public.notifications TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 5 · conversations + messages
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "conversations_own"   ON public.conversations;
DROP POLICY IF EXISTS "conversations_admin" ON public.conversations;
CREATE POLICY "conversations_own"   ON public.conversations FOR ALL USING (auth.uid() = initiator_id OR auth.uid() = recipient_id);
CREATE POLICY "conversations_admin" ON public.conversations FOR ALL USING (public.is_admin());
GRANT ALL ON public.conversations TO authenticated;

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "messages_own"   ON public.messages;
DROP POLICY IF EXISTS "messages_admin" ON public.messages;
CREATE POLICY "messages_own" ON public.messages FOR ALL USING (
  auth.uid() = sender_id OR EXISTS (
    SELECT 1 FROM public.conversations c WHERE c.id = conversation_id
    AND (c.initiator_id = auth.uid() OR c.recipient_id = auth.uid())
  )
);
CREATE POLICY "messages_admin" ON public.messages FOR ALL USING (public.is_admin());
GRANT ALL ON public.messages TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 6 · players
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "players_select" ON public.players;
DROP POLICY IF EXISTS "players_insert" ON public.players;
DROP POLICY IF EXISTS "players_update" ON public.players;
DROP POLICY IF EXISTS "players_delete" ON public.players;
CREATE POLICY "players_select" ON public.players FOR SELECT USING (is_public = true OR auth.uid() = profile_id OR public.is_admin());
CREATE POLICY "players_insert" ON public.players FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "players_update" ON public.players FOR UPDATE USING (auth.uid() = profile_id OR public.is_admin());
CREATE POLICY "players_delete" ON public.players FOR DELETE USING (auth.uid() = profile_id OR public.is_admin());
GRANT SELECT ON public.players TO anon;
GRANT ALL    ON public.players TO authenticated;

-- player_history — PK is player_id (not profile_id)
ALTER TABLE public.player_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "player_history_own"    ON public.player_history;
DROP POLICY IF EXISTS "player_history_select" ON public.player_history;
CREATE POLICY "player_history_select" ON public.player_history FOR SELECT USING (true);
CREATE POLICY "player_history_own"    ON public.player_history FOR ALL    USING (
  EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.profile_id = auth.uid())
);
GRANT SELECT ON public.player_history TO anon;
GRANT ALL    ON public.player_history TO authenticated;

-- player_private — PK is player_id
ALTER TABLE public.player_private ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "player_private_own"   ON public.player_private;
DROP POLICY IF EXISTS "player_private_admin" ON public.player_private;
CREATE POLICY "player_private_own" ON public.player_private FOR ALL USING (
  EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.profile_id = auth.uid())
);
CREATE POLICY "player_private_admin" ON public.player_private FOR ALL USING (public.is_admin());
GRANT ALL ON public.player_private TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 7 · coach_profiles
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.coach_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "coach_profiles_select" ON public.coach_profiles;
DROP POLICY IF EXISTS "coach_profiles_own"    ON public.coach_profiles;
DROP POLICY IF EXISTS "coach_profiles_admin"  ON public.coach_profiles;
CREATE POLICY "coach_profiles_select" ON public.coach_profiles FOR SELECT USING (true);
CREATE POLICY "coach_profiles_own"    ON public.coach_profiles FOR ALL    USING (auth.uid() = user_id);
CREATE POLICY "coach_profiles_admin"  ON public.coach_profiles FOR ALL    USING (public.is_admin());
GRANT SELECT ON public.coach_profiles TO anon;
GRANT ALL    ON public.coach_profiles TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 8 · agent_profiles
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.agent_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "agent_profiles_select" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_own"    ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_admin"  ON public.agent_profiles;
CREATE POLICY "agent_profiles_select" ON public.agent_profiles FOR SELECT USING (is_public = true OR auth.uid() = user_id OR public.is_admin());
CREATE POLICY "agent_profiles_own"    ON public.agent_profiles FOR ALL    USING (auth.uid() = user_id);
CREATE POLICY "agent_profiles_admin"  ON public.agent_profiles FOR ALL    USING (public.is_admin());
GRANT SELECT ON public.agent_profiles TO anon;
GRANT ALL    ON public.agent_profiles TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 9 · academy_profiles
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.academy_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "academy_profiles_select" ON public.academy_profiles;
DROP POLICY IF EXISTS "academy_profiles_own"    ON public.academy_profiles;
DROP POLICY IF EXISTS "academy_profiles_admin"  ON public.academy_profiles;
CREATE POLICY "academy_profiles_select" ON public.academy_profiles FOR SELECT USING (true);
CREATE POLICY "academy_profiles_own"    ON public.academy_profiles FOR ALL    USING (auth.uid() = user_id);
CREATE POLICY "academy_profiles_admin"  ON public.academy_profiles FOR ALL    USING (public.is_admin());
GRANT SELECT ON public.academy_profiles TO anon;
GRANT ALL    ON public.academy_profiles TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 10 · clubs
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "clubs_select" ON public.clubs;
DROP POLICY IF EXISTS "clubs_own"    ON public.clubs;
DROP POLICY IF EXISTS "clubs_admin"  ON public.clubs;
CREATE POLICY "clubs_select" ON public.clubs FOR SELECT USING (status = 'active' OR auth.uid() = owner_id OR public.is_admin());
CREATE POLICY "clubs_own"    ON public.clubs FOR ALL    USING (auth.uid() = owner_id);
CREATE POLICY "clubs_admin"  ON public.clubs FOR ALL    USING (public.is_admin());
GRANT SELECT ON public.clubs TO anon;
GRANT ALL    ON public.clubs TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 11 · jobs + opportunities + applications
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "jobs_select" ON public.jobs;
DROP POLICY IF EXISTS "jobs_own"    ON public.jobs;
DROP POLICY IF EXISTS "jobs_admin"  ON public.jobs;
CREATE POLICY "jobs_select" ON public.jobs FOR SELECT USING (true);
CREATE POLICY "jobs_own"    ON public.jobs FOR ALL USING (
  EXISTS (SELECT 1 FROM public.clubs c WHERE c.id = club_id AND c.owner_id = auth.uid())
  OR public.is_admin()
);
GRANT SELECT ON public.jobs TO anon;
GRANT ALL    ON public.jobs TO authenticated;

ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "opportunities_select" ON public.opportunities;
DROP POLICY IF EXISTS "opportunities_own"    ON public.opportunities;
DROP POLICY IF EXISTS "opportunities_admin"  ON public.opportunities;
CREATE POLICY "opportunities_select" ON public.opportunities FOR SELECT USING (status = 'open' OR auth.uid() = posted_by OR public.is_admin());
CREATE POLICY "opportunities_own"    ON public.opportunities FOR ALL    USING (auth.uid() = posted_by);
CREATE POLICY "opportunities_admin"  ON public.opportunities FOR ALL    USING (public.is_admin());
GRANT SELECT ON public.opportunities TO anon;
GRANT ALL    ON public.opportunities TO authenticated;

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "applications_own"   ON public.applications;
DROP POLICY IF EXISTS "applications_admin" ON public.applications;
CREATE POLICY "applications_own" ON public.applications FOR ALL USING (
  EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.profile_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.jobs j WHERE j.id = job_id AND j.club_id IN (SELECT id FROM public.clubs WHERE owner_id = auth.uid()))
  OR public.is_admin()
);
GRANT ALL ON public.applications TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 12 · feed_posts + post_likes + post_comments + media_assets
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.feed_posts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "feed_posts_select" ON public.feed_posts;
DROP POLICY IF EXISTS "feed_posts_own"    ON public.feed_posts;
DROP POLICY IF EXISTS "feed_posts_admin"  ON public.feed_posts;
CREATE POLICY "feed_posts_select" ON public.feed_posts FOR SELECT USING (status = 'published' OR auth.uid() = author_id OR public.is_admin());
CREATE POLICY "feed_posts_own"    ON public.feed_posts FOR ALL    USING (auth.uid() = author_id);
CREATE POLICY "feed_posts_admin"  ON public.feed_posts FOR ALL    USING (public.is_admin());
GRANT SELECT ON public.feed_posts TO anon;
GRANT ALL    ON public.feed_posts TO authenticated;

ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "post_likes_own"    ON public.post_likes;
DROP POLICY IF EXISTS "post_likes_select" ON public.post_likes;
CREATE POLICY "post_likes_select" ON public.post_likes FOR SELECT USING (true);
CREATE POLICY "post_likes_own"    ON public.post_likes FOR ALL    USING (auth.uid() = user_id);
GRANT SELECT ON public.post_likes TO anon;
GRANT ALL    ON public.post_likes TO authenticated;

ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "post_comments_own"    ON public.post_comments;
DROP POLICY IF EXISTS "post_comments_select" ON public.post_comments;
CREATE POLICY "post_comments_select" ON public.post_comments FOR SELECT USING (deleted_at IS NULL);
CREATE POLICY "post_comments_own"    ON public.post_comments FOR ALL    USING (auth.uid() = user_id);
GRANT SELECT ON public.post_comments TO anon;
GRANT ALL    ON public.post_comments TO authenticated;

ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "media_assets_own"    ON public.media_assets;
DROP POLICY IF EXISTS "media_assets_select" ON public.media_assets;
CREATE POLICY "media_assets_select" ON public.media_assets FOR SELECT USING (visibility = 'public' OR auth.uid() = owner_id OR public.is_admin());
CREATE POLICY "media_assets_own"    ON public.media_assets FOR ALL    USING (auth.uid() = owner_id);
GRANT SELECT ON public.media_assets TO anon;
GRANT ALL    ON public.media_assets TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 13 · reports
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "reports_own"                ON public.reports;
DROP POLICY IF EXISTS "reports_read_authenticated" ON public.reports;
DROP POLICY IF EXISTS "reports_admin"              ON public.reports;
CREATE POLICY "reports_own"                ON public.reports FOR ALL    USING (auth.uid() = reporter_id);
CREATE POLICY "reports_admin"              ON public.reports FOR ALL    USING (public.is_admin());
CREATE POLICY "reports_read_authenticated" ON public.reports FOR SELECT USING (auth.role() = 'authenticated');
GRANT ALL ON public.reports TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 14 · watchlists
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.watchlists ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "watchlists_own"   ON public.watchlists;
DROP POLICY IF EXISTS "watchlists_admin" ON public.watchlists;
CREATE POLICY "watchlists_own"   ON public.watchlists FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "watchlists_admin" ON public.watchlists FOR ALL USING (public.is_admin());
GRANT ALL ON public.watchlists TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 15 · access_requests + contact_unlocks + agent_recommendations
-- ═══════════════════════════════════════════════════════════════════════════════
-- access_requests — owner column is agent_user_id, target is player_id or academy_id
ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "access_requests_own"   ON public.access_requests;
DROP POLICY IF EXISTS "access_requests_admin" ON public.access_requests;
CREATE POLICY "access_requests_own" ON public.access_requests FOR ALL USING (
  auth.uid() = agent_user_id
  OR EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.profile_id = auth.uid())
);
CREATE POLICY "access_requests_admin" ON public.access_requests FOR ALL USING (public.is_admin());
GRANT ALL ON public.access_requests TO authenticated;

-- contact_unlocks — owner is unlocker_id
ALTER TABLE public.contact_unlocks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "contact_unlocks_own"   ON public.contact_unlocks;
DROP POLICY IF EXISTS "contact_unlocks_admin" ON public.contact_unlocks;
CREATE POLICY "contact_unlocks_own"   ON public.contact_unlocks FOR ALL USING (auth.uid() = unlocker_id OR auth.uid() = (SELECT profile_id FROM public.players WHERE id = player_id));
CREATE POLICY "contact_unlocks_admin" ON public.contact_unlocks FOR ALL USING (public.is_admin());
GRANT ALL ON public.contact_unlocks TO authenticated;

-- agent_recommendations — owner is recommender_user_id
ALTER TABLE public.agent_recommendations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "agent_rec_own"    ON public.agent_recommendations;
DROP POLICY IF EXISTS "agent_rec_select" ON public.agent_recommendations;
CREATE POLICY "agent_rec_select" ON public.agent_recommendations FOR SELECT USING (
  auth.uid() = recommender_user_id
  OR EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.profile_id = auth.uid())
);
CREATE POLICY "agent_rec_own" ON public.agent_recommendations FOR ALL USING (auth.uid() = recommender_user_id);
GRANT ALL ON public.agent_recommendations TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 16 · academy_player_verifications
-- ═══════════════════════════════════════════════════════════════════════════════
-- academy_player_verifications — owner is submitted_by
ALTER TABLE public.academy_player_verifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "acad_pv_own"   ON public.academy_player_verifications;
DROP POLICY IF EXISTS "acad_pv_admin" ON public.academy_player_verifications;
CREATE POLICY "acad_pv_own"   ON public.academy_player_verifications FOR ALL USING (auth.uid() = submitted_by);
CREATE POLICY "acad_pv_admin" ON public.academy_player_verifications FOR ALL USING (public.is_admin());
GRANT ALL ON public.academy_player_verifications TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 17 · uploads (duplicate detection table)
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.uploads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "uploads_own"    ON public.uploads;
DROP POLICY IF EXISTS "uploads_admin"  ON public.uploads;
DROP POLICY IF EXISTS "uploads_select" ON public.uploads;
CREATE POLICY "uploads_select" ON public.uploads FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "uploads_own"    ON public.uploads FOR ALL    USING (auth.uid() = user_id);
CREATE POLICY "uploads_admin"  ON public.uploads FOR ALL    USING (public.is_admin());
GRANT ALL ON public.uploads TO authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 18 · Storage buckets + policies
-- ═══════════════════════════════════════════════════════════════════════════════
-- verification-docs bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-docs', 'verification-docs', false, 10485760,
  ARRAY['application/pdf','image/jpeg','image/png','image/webp',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
) ON CONFLICT (id) DO NOTHING;

-- public-media bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('public-media', 'public-media', true, 10485760)
ON CONFLICT (id) DO NOTHING;

-- private-documents bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('private-documents', 'private-documents', false, 10485760)
ON CONFLICT (id) DO NOTHING;

-- Drop all old storage policies first
DROP POLICY IF EXISTS "verif_docs_user_insert"    ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_user_select"    ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_user_delete"    ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_admin_all"      ON storage.objects;
DROP POLICY IF EXISTS "private_docs_user_insert"  ON storage.objects;
DROP POLICY IF EXISTS "private_docs_user_select"  ON storage.objects;
DROP POLICY IF EXISTS "private_docs_user_delete"  ON storage.objects;
DROP POLICY IF EXISTS "private_docs_admin_select" ON storage.objects;
DROP POLICY IF EXISTS "public_media_read"         ON storage.objects;
DROP POLICY IF EXISTS "public_media_insert"       ON storage.objects;
DROP POLICY IF EXISTS "public_media_update"       ON storage.objects;
DROP POLICY IF EXISTS "public_media_delete"       ON storage.objects;

-- verification-docs
CREATE POLICY "verif_docs_user_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'verification-docs');
CREATE POLICY "verif_docs_user_select" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "verif_docs_user_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "verif_docs_admin_all"   ON storage.objects FOR ALL    TO authenticated
  USING (bucket_id = 'verification-docs' AND public.is_admin());

-- private-documents
CREATE POLICY "private_docs_user_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'private-documents');
CREATE POLICY "private_docs_user_select" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'private-documents' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "private_docs_user_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'private-documents' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "private_docs_admin_select" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'private-documents' AND public.is_admin());

-- public-media
CREATE POLICY "public_media_read"   ON storage.objects FOR SELECT TO public        USING (bucket_id = 'public-media');
CREATE POLICY "public_media_insert" ON storage.objects FOR INSERT TO authenticated  WITH CHECK (bucket_id = 'public-media');
CREATE POLICY "public_media_update" ON storage.objects FOR UPDATE TO authenticated  USING (bucket_id = 'public-media');
CREATE POLICY "public_media_delete" ON storage.objects FOR DELETE TO authenticated  USING (bucket_id = 'public-media');

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 19 · Missing columns
-- ═══════════════════════════════════════════════════════════════════════════════
-- agent_profiles
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS agent_type        text;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS facebook_url      text;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS instagram_url     text;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS twitter_url       text;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS youtube_url       text;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS tiktok_url        text;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS website_url       text;
ALTER TABLE public.agent_profiles ADD COLUMN IF NOT EXISTS verified_badge    boolean NOT NULL DEFAULT false;

-- academy_profiles
ALTER TABLE public.academy_profiles ADD COLUMN IF NOT EXISTS leagues         text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.academy_profiles ADD COLUMN IF NOT EXISTS languages       text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.academy_profiles ADD COLUMN IF NOT EXISTS facebook_url    text;
ALTER TABLE public.academy_profiles ADD COLUMN IF NOT EXISTS instagram_url   text;
ALTER TABLE public.academy_profiles ADD COLUMN IF NOT EXISTS twitter_url     text;
ALTER TABLE public.academy_profiles ADD COLUMN IF NOT EXISTS youtube_url     text;
ALTER TABLE public.academy_profiles ADD COLUMN IF NOT EXISTS tiktok_url      text;
ALTER TABLE public.academy_profiles ADD COLUMN IF NOT EXISTS website_url     text;

-- coach_profiles (analyst also uses this table)
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS facebook_url      text;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS instagram_url     text;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS twitter_url       text;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS youtube_url       text;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS tiktok_url        text;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS website_url       text;
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS specialisations   text[];
ALTER TABLE public.coach_profiles ADD COLUMN IF NOT EXISTS sub_role          text;

-- players
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS facebook_url             text;
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS instagram_url            text;
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS twitter_url              text;
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS youtube_url              text;
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS tiktok_url               text;
ALTER TABLE public.players ADD COLUMN IF NOT EXISTS website_url              text;

-- clubs
ALTER TABLE public.clubs ADD COLUMN IF NOT EXISTS verified_badge             boolean NOT NULL DEFAULT false;
ALTER TABLE public.clubs ADD COLUMN IF NOT EXISTS facebook_url               text;
ALTER TABLE public.clubs ADD COLUMN IF NOT EXISTS instagram_url              text;
ALTER TABLE public.clubs ADD COLUMN IF NOT EXISTS twitter_url                text;
ALTER TABLE public.clubs ADD COLUMN IF NOT EXISTS youtube_url                text;
ALTER TABLE public.clubs ADD COLUMN IF NOT EXISTS tiktok_url                 text;
ALTER TABLE public.clubs ADD COLUMN IF NOT EXISTS website_url                text;

-- profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_path             text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS sport                   text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status                  text NOT NULL DEFAULT 'active';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verification_badge      boolean NOT NULL DEFAULT false;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 20 · Schema grants (anon search + public read)
-- ═══════════════════════════════════════════════════════════════════════════════
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 21 · public_profile_badges view
-- ═══════════════════════════════════════════════════════════════════════════════
DROP VIEW IF EXISTS public.public_profile_badges CASCADE;
CREATE OR REPLACE VIEW public.public_profile_badges AS
  SELECT p.id AS profile_id, p.role, p.verification_status,
         p.verification_badge, p.status, p.sport
  FROM public.profiles p WHERE p.status = 'active';
GRANT SELECT ON public.public_profile_badges TO anon, authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 22 · Protect verification fields trigger (users can't self-verify)
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.profiles DISABLE TRIGGER protect_profile_verification_fields;

CREATE OR REPLACE FUNCTION public.protect_verification_fields()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF (
    new.verification_badge IS DISTINCT FROM old.verification_badge
    OR (
      new.verification_status IS DISTINCT FROM old.verification_status
      AND new.verification_status NOT IN ('pending', 'unverified')
    )
  ) AND NOT public.current_user_is_admin() THEN
    RAISE EXCEPTION 'Only an administrator can award or revoke verification badges.';
  END IF;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_verification_fields ON public.profiles;
CREATE TRIGGER protect_profile_verification_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_verification_fields();

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 23 · Fix admin account + activate null-status users
-- ═══════════════════════════════════════════════════════════════════════════════
UPDATE public.profiles
SET role = 'super_admin', verification_status = 'verified',
    status = 'active', updated_at = now()
WHERE email = 'sportbridge.online@gmail.com';

-- Users registered but never got a status value
UPDATE public.profiles
SET status = 'active', updated_at = now()
WHERE status IS NULL OR status = '';

ALTER TABLE public.profiles ENABLE TRIGGER protect_profile_verification_fields;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 24 · Verification checks — confirm everything worked
-- ═══════════════════════════════════════════════════════════════════════════════
SELECT '1 admin account' AS check_name, email, role, verification_status, status
FROM public.profiles WHERE email = 'sportbridge.online@gmail.com';

SELECT '2 unverified users' AS check_name, COUNT(*) AS total
FROM public.profiles
WHERE verification_status IN ('unverified','pending','rejected') AND role != 'super_admin';

SELECT '3 is_admin fn' AS check_name, proname
FROM pg_proc WHERE proname IN ('is_admin','current_user_is_admin')
  AND pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public');

SELECT '4 verif-docs bucket' AS check_name, id, public AS is_public
FROM storage.buckets WHERE id IN ('verification-docs','public-media','private-documents');

SELECT '5 agent_type column' AS check_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'agent_profiles' AND column_name = 'agent_type';

SELECT '6 leagues column' AS check_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'academy_profiles' AND column_name IN ('leagues','languages');

SELECT '7 profiles policies' AS check_name, policyname, cmd
FROM pg_policies WHERE tablename = 'profiles' ORDER BY policyname;
