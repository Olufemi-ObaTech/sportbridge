-- =============================================================================
-- SportBridge — SETUP-ALL-STORAGE-AND-COLUMNS.sql
-- ONE FILE TO RUN — fixes ALL storage + column issues:
--   1. Creates verification-docs bucket (private, admin-readable)
--   2. Fixes all storage policies
--   3. Adds missing columns (agent_type, leagues, languages)
--   4. Fixes player search permissions
--   5. Fixes admin verify/reject permissions
--
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- SAFE TO RUN MULTIPLE TIMES
-- =============================================================================

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 1: Create verification-docs bucket
-- ═══════════════════════════════════════════════════════════════════════════════
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-docs',
  'verification-docs',
  false,
  10485760,
  ARRAY[
    'application/pdf',
    'image/jpeg', 'image/png', 'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 2: Storage policies for verification-docs
-- ═══════════════════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS "verif_docs_user_insert"      ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_user_select"      ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_user_delete"      ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_admin_all"        ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_admin_select"     ON storage.objects;

-- Users upload their own documents
CREATE POLICY "verif_docs_user_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'verification-docs');

-- Users read their own documents
CREATE POLICY "verif_docs_user_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Admin reads ALL documents (for verification review)
CREATE POLICY "verif_docs_admin_all" ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND public.is_admin()
  );

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 3: Fix private-documents — admin can read all
-- ═══════════════════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS "private_docs_admin_select" ON storage.objects;
DROP POLICY IF EXISTS "private_docs_user_insert"  ON storage.objects;
DROP POLICY IF EXISTS "private_docs_user_select"  ON storage.objects;
DROP POLICY IF EXISTS "private_docs_user_delete"  ON storage.objects;

CREATE POLICY "private_docs_user_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'private-documents');

CREATE POLICY "private_docs_user_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'private-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "private_docs_admin_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'private-documents'
    AND public.is_admin()
  );

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 4: Fix public-media policies
-- ═══════════════════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS "public_media_read"   ON storage.objects;
DROP POLICY IF EXISTS "public_media_insert" ON storage.objects;
DROP POLICY IF EXISTS "public_media_update" ON storage.objects;
DROP POLICY IF EXISTS "public_media_delete" ON storage.objects;

CREATE POLICY "public_media_read"   ON storage.objects FOR SELECT TO public     USING (bucket_id = 'public-media');
CREATE POLICY "public_media_insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'public-media');
CREATE POLICY "public_media_update" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'public-media');
CREATE POLICY "public_media_delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'public-media');

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 5: Missing columns
-- ═══════════════════════════════════════════════════════════════════════════════
ALTER TABLE public.agent_profiles     ADD COLUMN IF NOT EXISTS agent_type text;
ALTER TABLE public.academy_profiles   ADD COLUMN IF NOT EXISTS leagues   text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.academy_profiles   ADD COLUMN IF NOT EXISTS languages text[] NOT NULL DEFAULT '{}';

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 6: Player search permissions
-- ═══════════════════════════════════════════════════════════════════════════════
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

GRANT UPDATE (views_count) ON public.players TO authenticated;

ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "players_select"        ON public.players;
DROP POLICY IF EXISTS "players_select_public" ON public.players;
DROP POLICY IF EXISTS "players_insert"        ON public.players;
DROP POLICY IF EXISTS "players_update"        ON public.players;

CREATE POLICY "players_select" ON public.players FOR SELECT USING (is_public = true OR auth.uid() = profile_id);
CREATE POLICY "players_insert" ON public.players FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "players_update" ON public.players FOR UPDATE USING (auth.uid() = profile_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 7: Recreate public_profile_badges view
-- ═══════════════════════════════════════════════════════════════════════════════
DROP VIEW IF EXISTS public.public_profile_badges CASCADE;
CREATE OR REPLACE VIEW public.public_profile_badges AS
SELECT p.id AS profile_id, p.role, p.verification_status, p.verification_badge, p.status, p.sport
FROM public.profiles p WHERE p.status = 'active';
GRANT SELECT ON public.public_profile_badges TO anon, authenticated;

-- ═══════════════════════════════════════════════════════════════════════════════
-- PART 8: Verify everything
-- ═══════════════════════════════════════════════════════════════════════════════
SELECT 'verification-docs bucket' AS check_name, id, name, public AS is_public
FROM storage.buckets WHERE id = 'verification-docs';

SELECT 'agent_type column' AS check_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'agent_profiles' AND column_name = 'agent_type';

SELECT 'players anon grants' AS check_name, COUNT(*)::text AS grant_count
FROM information_schema.column_privileges
WHERE table_name = 'players' AND grantee = 'anon' AND privilege_type = 'SELECT';
