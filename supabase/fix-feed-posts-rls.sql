-- =============================================================================
-- Fix feed_posts anonymous read permissions
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- Fixes: "permission denied for table feed_posts" for unauthenticated users
-- =============================================================================

-- 1. Ensure RLS is enabled
ALTER TABLE public.feed_posts ENABLE ROW LEVEL SECURITY;

-- 2. Grant column-level SELECT to anon (required even with RLS policy)
GRANT SELECT (
  id, author_id, sport, content, media_urls, visibility, status,
  is_pinned, is_training, training_link, training_at, training_duration_minutes,
  is_live, live_link, live_at, likes_count, comments_count, created_at
) ON public.feed_posts TO anon;

-- 3. Recreate the public read policy
DROP POLICY IF EXISTS "feed posts visible read" ON public.feed_posts;
CREATE POLICY "feed posts visible read" ON public.feed_posts
  FOR SELECT TO anon
  USING (
    visibility = 'public'
    AND status = 'published'
    AND public.profile_is_active(author_id)
  );

-- 4. Also fix post_comments and post_likes for anonymous reads
GRANT SELECT (id, feed_post_id, user_id, body, created_at) ON public.post_comments TO anon;
GRANT SELECT (id, feed_post_id, user_id, created_at) ON public.post_likes TO anon;

DROP POLICY IF EXISTS "post comments visible read" ON public.post_comments;
CREATE POLICY "post comments visible read" ON public.post_comments
  FOR SELECT TO anon
  USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM public.feed_posts
      WHERE feed_posts.id = feed_post_id
        AND feed_posts.visibility = 'public'
        AND feed_posts.status = 'published'
    )
  );

-- 5. Verify
SELECT schemaname, tablename, policyname, roles, cmd
FROM pg_policies
WHERE tablename IN ('feed_posts', 'post_comments', 'post_likes')
  AND 'anon' = ANY(roles)
ORDER BY tablename, policyname;
