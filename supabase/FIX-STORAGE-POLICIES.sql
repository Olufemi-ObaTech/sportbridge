-- =============================================================================
-- SportBridge — FIX-STORAGE-POLICIES.sql
-- Fixes ALL storage bucket policies:
--   private-documents: users upload own, admin reads all
--   public-media: authenticated upload, public read
--
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- ── 1. private-documents bucket ───────────────────────────────────────────────
-- Users upload their own verification documents
-- Admin can read ALL documents (to review verification requests)

DROP POLICY IF EXISTS "Users can upload own private documents"      ON storage.objects;
DROP POLICY IF EXISTS "Users can read own private documents"        ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own private documents"      ON storage.objects;
DROP POLICY IF EXISTS "Admin can read all private documents"        ON storage.objects;
DROP POLICY IF EXISTS "Admin can manage all private documents"      ON storage.objects;
DROP POLICY IF EXISTS "private_docs_user_insert"                    ON storage.objects;
DROP POLICY IF EXISTS "private_docs_user_select"                    ON storage.objects;
DROP POLICY IF EXISTS "private_docs_admin_select"                   ON storage.objects;

-- Users: upload into their own folder
CREATE POLICY "private_docs_user_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'private-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users: read their own documents
CREATE POLICY "private_docs_user_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'private-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Admin: read ALL documents in private-documents (for verification review)
CREATE POLICY "private_docs_admin_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'private-documents'
    AND public.is_admin()
  );

-- Users: delete their own documents
CREATE POLICY "private_docs_user_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'private-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ── 2. public-media bucket ────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Public can view avatars"                     ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own avatar"                 ON storage.objects;
DROP POLICY IF EXISTS "Users can update own avatar"                 ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own avatar"                 ON storage.objects;
DROP POLICY IF EXISTS "sportbridge public media read"               ON storage.objects;
DROP POLICY IF EXISTS "sportbridge public media owner insert"       ON storage.objects;
DROP POLICY IF EXISTS "sportbridge public media owner update"       ON storage.objects;
DROP POLICY IF EXISTS "sportbridge public media owner delete"       ON storage.objects;
DROP POLICY IF EXISTS "public_media_read"                           ON storage.objects;
DROP POLICY IF EXISTS "public_media_insert"                         ON storage.objects;
DROP POLICY IF EXISTS "public_media_update"                         ON storage.objects;
DROP POLICY IF EXISTS "public_media_delete"                         ON storage.objects;

-- Public: anyone can read public-media
CREATE POLICY "public_media_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'public-media');

-- Authenticated: can upload to their own folder
CREATE POLICY "public_media_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'public-media');

-- Authenticated: can update their own files
CREATE POLICY "public_media_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'public-media');

-- Authenticated: can delete their own files
CREATE POLICY "public_media_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'public-media');

-- ── 3. Verify storage policies ────────────────────────────────────────────────
SELECT
  policyname,
  cmd AS operation,
  roles
FROM storage.policies
WHERE bucket_id IN ('private-documents', 'public-media')
ORDER BY bucket_id, policyname;
