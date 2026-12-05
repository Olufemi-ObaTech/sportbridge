-- =============================================================================
-- Fix Community Feed media upload permissions
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Ensure public-media bucket exists and is public
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'public-media',
  'public-media',
  true,
  104857600, -- 100 MB
  ARRAY['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/quicktime']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 104857600,
  allowed_mime_types = ARRAY['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/quicktime'];

-- Drop old policies
DROP POLICY IF EXISTS "Users upload own public media"     ON storage.objects;
DROP POLICY IF EXISTS "Public media is public"            ON storage.objects;
DROP POLICY IF EXISTS "Users delete own public media"     ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users upload media"  ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view public media"      ON storage.objects;

-- Allow any authenticated user to upload to public-media
CREATE POLICY "Authenticated users upload media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'public-media');

-- Allow everyone to view public media
CREATE POLICY "Anyone can view public media" ON storage.objects
  FOR SELECT USING (bucket_id = 'public-media');

-- Allow users to delete their own uploads
CREATE POLICY "Users delete own public media" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'public-media' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

-- Feed posts RLS
ALTER TABLE public.feed_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "feed: public read"  ON public.feed_posts;
DROP POLICY IF EXISTS "feed: own row"      ON public.feed_posts;
DROP POLICY IF EXISTS "feed: admin all"    ON public.feed_posts;
DROP POLICY IF EXISTS "feed: insert own"   ON public.feed_posts;
DROP POLICY IF EXISTS "feed: update own"   ON public.feed_posts;

CREATE POLICY "feed: public read" ON public.feed_posts
  FOR SELECT USING (visibility = 'public' AND status = 'published');

CREATE POLICY "feed: read own drafts" ON public.feed_posts
  FOR SELECT TO authenticated
  USING (author_id = auth.uid());

CREATE POLICY "feed: insert own" ON public.feed_posts
  FOR INSERT TO authenticated
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "feed: update own" ON public.feed_posts
  FOR UPDATE TO authenticated
  USING (author_id = auth.uid())
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "feed: admin all" ON public.feed_posts
  FOR ALL TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('super_admin','admin')
    OR (auth.jwt() -> 'user_metadata' ->> 'role') IN ('super_admin','admin')
  );

-- Post likes RLS
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "likes: own row"   ON public.post_likes;
DROP POLICY IF EXISTS "likes: read all"  ON public.post_likes;
CREATE POLICY "likes: read all"  ON public.post_likes FOR SELECT USING (true);
CREATE POLICY "likes: own row"   ON public.post_likes FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Post comments RLS
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "comments: read all" ON public.post_comments;
DROP POLICY IF EXISTS "comments: own row"  ON public.post_comments;
CREATE POLICY "comments: read all" ON public.post_comments FOR SELECT USING (true);
CREATE POLICY "comments: own row"  ON public.post_comments FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Media assets RLS
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "media: public read" ON public.media_assets;
DROP POLICY IF EXISTS "media: own row"     ON public.media_assets;
CREATE POLICY "media: public read" ON public.media_assets FOR SELECT USING (visibility = 'public');
CREATE POLICY "media: own row"     ON public.media_assets FOR ALL TO authenticated
  USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

SELECT 'Feed media permissions fixed' AS status;
