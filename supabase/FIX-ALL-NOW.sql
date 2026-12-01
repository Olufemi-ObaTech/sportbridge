-- =============================================================================
-- SportBridge — FIX-ALL-NOW.sql
-- Run this ONCE in Supabase SQL Editor to fix ALL errors:
--   1. is_admin() + current_user_is_admin() security-definer functions
--   2. profiles RLS — admin sees ALL profiles (fixes empty verification queue)
--   3. verification_requests RLS — admin full access
--   4. notifications / conversations / messages — admin can insert for anyone
--   5. agent_profiles + clubs — admin can update verified_badge
--   6. reports — admin full access
--   7. verification-docs storage bucket (private)
--   8. All storage policies (verification-docs, private-documents, public-media)
--   9. Missing columns: agent_type, leagues, languages
--  10. Players search permissions (anon + authenticated)
--  11. Trigger to protect verification fields (non-admin can't self-verify)
--  12. Confirm admin account
--
-- SAFE TO RE-RUN. Run at:
-- https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- ── 1. is_admin() — security-definer, no recursion ───────────────────────────
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid()) AND role = 'super_admin'
  );
$$;
REVOKE ALL ON FUNCTION public.is_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.current_user_is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid()) AND role = 'super_admin'
  );
$$;
REVOKE ALL ON FUNCTION public.current_user_is_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO authenticated;

-- ── 2. profiles RLS ──────────────────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update" ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete" ON public.profiles;
DROP POLICY IF EXISTS "profiles_admin"  ON public.profiles;

-- SELECT: own row, OR active users, OR admin sees everyone (critical for queue)
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (
    auth.uid() = id
    OR status = 'active'
    OR public.is_admin()
  );

-- INSERT: own row only
CREATE POLICY "profiles_insert" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- UPDATE: own row OR admin
CREATE POLICY "profiles_update" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- DELETE: own row OR admin
CREATE POLICY "profiles_delete" ON public.profiles
  FOR DELETE USING (auth.uid() = id OR public.is_admin());

GRANT ALL ON public.profiles TO authenticated;

-- ── 3. verification_requests ─────────────────────────────────────────────────
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "verif_req_own"   ON public.verification_requests;
DROP POLICY IF EXISTS "verif_req_admin" ON public.verification_requests;

CREATE POLICY "verif_req_own" ON public.verification_requests
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "verif_req_admin" ON public.verification_requests
  FOR ALL USING (public.is_admin());

GRANT ALL ON public.verification_requests TO authenticated;

-- ── 4. notifications ─────────────────────────────────────────────────────────
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_own"          ON public.notifications;
DROP POLICY IF EXISTS "notifications_insert_admin" ON public.notifications;
DROP POLICY IF EXISTS "notifications_admin"        ON public.notifications;

CREATE POLICY "notifications_own" ON public.notifications
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "notifications_insert_admin" ON public.notifications
  FOR INSERT WITH CHECK (public.is_admin());

GRANT ALL ON public.notifications TO authenticated;

-- ── 5. conversations ─────────────────────────────────────────────────────────
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "conversations_own"   ON public.conversations;
DROP POLICY IF EXISTS "conversations_admin" ON public.conversations;

CREATE POLICY "conversations_own" ON public.conversations
  FOR ALL USING (auth.uid() = initiator_id OR auth.uid() = recipient_id);

CREATE POLICY "conversations_admin" ON public.conversations
  FOR ALL USING (public.is_admin());

GRANT ALL ON public.conversations TO authenticated;

-- ── 6. messages ──────────────────────────────────────────────────────────────
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "messages_own"   ON public.messages;
DROP POLICY IF EXISTS "messages_admin" ON public.messages;

CREATE POLICY "messages_own" ON public.messages
  FOR ALL USING (
    auth.uid() = sender_id OR EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.initiator_id = auth.uid() OR c.recipient_id = auth.uid())
    )
  );

CREATE POLICY "messages_admin" ON public.messages
  FOR ALL USING (public.is_admin());

GRANT ALL ON public.messages TO authenticated;

-- ── 7. agent_profiles ────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "agent_profiles_select" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_own"    ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_admin"  ON public.agent_profiles;

CREATE POLICY "agent_profiles_select" ON public.agent_profiles
  FOR SELECT USING (is_public = true OR auth.uid() = user_id OR public.is_admin());

CREATE POLICY "agent_profiles_own" ON public.agent_profiles
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "agent_profiles_admin" ON public.agent_profiles
  FOR ALL USING (public.is_admin());

GRANT SELECT ON public.agent_profiles TO anon;
GRANT ALL    ON public.agent_profiles TO authenticated;

-- ── 8. clubs ─────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "clubs_select" ON public.clubs;
DROP POLICY IF EXISTS "clubs_own"    ON public.clubs;
DROP POLICY IF EXISTS "clubs_admin"  ON public.clubs;

CREATE POLICY "clubs_select" ON public.clubs
  FOR SELECT USING (status = 'active' OR auth.uid() = owner_id OR public.is_admin());

CREATE POLICY "clubs_own" ON public.clubs
  FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "clubs_admin" ON public.clubs
  FOR ALL USING (public.is_admin());

GRANT SELECT ON public.clubs TO anon;
GRANT ALL    ON public.clubs TO authenticated;

-- ── 9. reports ───────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "reports_own"                ON public.reports;
DROP POLICY IF EXISTS "reports_read_authenticated" ON public.reports;
DROP POLICY IF EXISTS "reports_admin"              ON public.reports;

CREATE POLICY "reports_own"   ON public.reports FOR ALL USING (auth.uid() = reporter_id);
CREATE POLICY "reports_admin" ON public.reports FOR ALL USING (public.is_admin());
CREATE POLICY "reports_read_authenticated" ON public.reports
  FOR SELECT USING (auth.role() = 'authenticated');

GRANT ALL ON public.reports TO authenticated;

-- ── 10. verification-docs storage bucket ─────────────────────────────────────
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-docs', 'verification-docs', false, 10485760,
  ARRAY[
    'application/pdf', 'image/jpeg', 'image/png', 'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
) ON CONFLICT (id) DO NOTHING;

-- ── 11. Storage policies ──────────────────────────────────────────────────────
-- verification-docs
DROP POLICY IF EXISTS "verif_docs_user_insert" ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_user_select" ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_user_delete" ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_admin_all"   ON storage.objects;

CREATE POLICY "verif_docs_user_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'verification-docs');

CREATE POLICY "verif_docs_user_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "verif_docs_user_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "verif_docs_admin_all" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'verification-docs' AND public.is_admin());

-- private-documents
DROP POLICY IF EXISTS "private_docs_user_insert"  ON storage.objects;
DROP POLICY IF EXISTS "private_docs_user_select"  ON storage.objects;
DROP POLICY IF EXISTS "private_docs_user_delete"  ON storage.objects;
DROP POLICY IF EXISTS "private_docs_admin_select" ON storage.objects;

CREATE POLICY "private_docs_user_insert" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'private-documents');

CREATE POLICY "private_docs_user_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'private-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "private_docs_user_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'private-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "private_docs_admin_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'private-documents' AND public.is_admin());

-- public-media
DROP POLICY IF EXISTS "public_media_read"   ON storage.objects;
DROP POLICY IF EXISTS "public_media_insert" ON storage.objects;
DROP POLICY IF EXISTS "public_media_update" ON storage.objects;
DROP POLICY IF EXISTS "public_media_delete" ON storage.objects;

CREATE POLICY "public_media_read"   ON storage.objects FOR SELECT TO public        USING (bucket_id = 'public-media');
CREATE POLICY "public_media_insert" ON storage.objects FOR INSERT TO authenticated  WITH CHECK (bucket_id = 'public-media');
CREATE POLICY "public_media_update" ON storage.objects FOR UPDATE TO authenticated  USING (bucket_id = 'public-media');
CREATE POLICY "public_media_delete" ON storage.objects FOR DELETE TO authenticated  USING (bucket_id = 'public-media');

-- ── 12. Missing columns ───────────────────────────────────────────────────────
ALTER TABLE public.agent_profiles   ADD COLUMN IF NOT EXISTS agent_type text;
ALTER TABLE public.academy_profiles ADD COLUMN IF NOT EXISTS leagues    text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.academy_profiles ADD COLUMN IF NOT EXISTS languages  text[] NOT NULL DEFAULT '{}';

-- ── 13. Players search permissions ───────────────────────────────────────────
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT (
  id, profile_id, academy_id, display_name, position, secondary_position,
  age, country, nationality, region, availability, preferred_foot, foot,
  dominant_hand, height_cm, weight_kg, current_club, age_group, stats,
  primary_photo_path, is_public, status, created_at, views_count, bio,
  sport, gender, achievements, linkedin,
  facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url
) ON public.players TO anon;

GRANT SELECT, INSERT, UPDATE (
  profile_id, academy_id, display_name, position, secondary_position, age,
  country, nationality, bio, is_public, sport, gender, foot, preferred_foot,
  dominant_hand, height_cm, weight_kg, current_club, achievements, linkedin,
  region, stats, updated_at, availability, age_group, primary_photo_path,
  facebook_url, instagram_url, twitter_url, youtube_url, tiktok_url, website_url,
  views_count
) ON public.players TO authenticated;

ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "players_select" ON public.players;
DROP POLICY IF EXISTS "players_insert" ON public.players;
DROP POLICY IF EXISTS "players_update" ON public.players;

CREATE POLICY "players_select" ON public.players FOR SELECT USING (is_public = true OR auth.uid() = profile_id);
CREATE POLICY "players_insert" ON public.players FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "players_update" ON public.players FOR UPDATE USING (auth.uid() = profile_id);

-- ── 14. public_profile_badges view ───────────────────────────────────────────
DROP VIEW IF EXISTS public.public_profile_badges CASCADE;
CREATE OR REPLACE VIEW public.public_profile_badges AS
  SELECT p.id AS profile_id, p.role, p.verification_status, p.verification_badge, p.status, p.sport
  FROM public.profiles p WHERE p.status = 'active';
GRANT SELECT ON public.public_profile_badges TO anon, authenticated;

-- ── 15. Protect verification fields trigger ───────────────────────────────────
-- Temporarily disable so we can fix the admin account below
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

-- ── 16. Fix admin account + set null-status users to active ──────────────────
UPDATE public.profiles
SET role = 'super_admin', verification_status = 'verified', status = 'active', updated_at = now()
WHERE email = 'sportbridge.online@gmail.com';

-- Users with no status should be active
UPDATE public.profiles
SET status = 'active', updated_at = now()
WHERE status IS NULL OR status = '';

ALTER TABLE public.profiles ENABLE TRIGGER protect_profile_verification_fields;

-- ── 17. Verification ─────────────────────────────────────────────────────────
SELECT 'admin account' AS check_name, email, role, verification_status, status
FROM public.profiles WHERE email = 'sportbridge.online@gmail.com';

SELECT 'is_admin fn' AS check_name, proname, prosecdef
FROM pg_proc WHERE proname IN ('is_admin','current_user_is_admin')
  AND pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public');

SELECT 'verif-docs bucket' AS check_name, id, public AS is_public
FROM storage.buckets WHERE id = 'verification-docs';

SELECT 'profiles policies' AS check_name, policyname, cmd
FROM pg_policies WHERE tablename = 'profiles' ORDER BY policyname;

SELECT 'unverified profiles' AS check_name, COUNT(*) AS total
FROM public.profiles WHERE verification_status IN ('unverified','pending','rejected') AND role != 'super_admin';
