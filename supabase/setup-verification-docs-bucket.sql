-- =============================================================================
-- SportBridge — setup-verification-docs-bucket.sql
-- Creates a 'verification-docs' bucket for admin-viewable documents.
-- This bucket is PRIVATE but admin can read all files via signed URLs.
-- New verification submissions store docs here with clean paths.
--
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Create the bucket (private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-docs',
  'verification-docs',
  false,  -- private
  10485760, -- 10MB limit
  ARRAY[
    'application/pdf',
    'image/jpeg', 'image/png', 'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "verif_docs_user_insert"  ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_user_select"  ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_user_delete"  ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_admin_select" ON storage.objects;
DROP POLICY IF EXISTS "verif_docs_admin_all"    ON storage.objects;

-- Users: upload their own verification documents
CREATE POLICY "verif_docs_user_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'verification-docs'
  );

-- Users: read their own documents
CREATE POLICY "verif_docs_user_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Admin: read ALL verification documents (for reviewing submissions)
CREATE POLICY "verif_docs_admin_all" ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'verification-docs'
    AND public.is_admin()
  );

-- Also fix private-documents: admin can read all
DROP POLICY IF EXISTS "private_docs_admin_select" ON storage.objects;

CREATE POLICY "private_docs_admin_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'private-documents'
    AND public.is_admin()
  );

-- Verify buckets
SELECT id, name, public
FROM storage.buckets
WHERE id IN ('verification-docs', 'private-documents', 'public-media')
ORDER BY id;
