-- =============================================================================
-- SportBridge — Community Feed Demo Posts (10 posts, varied dates)
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- Creates 10 realistic posts with likes and comments.
-- Uses real profile IDs from your Supabase project.
-- Safe to re-run (deletes matching demo posts first).
-- =============================================================================

DO $$
DECLARE
  v_academy1  UUID;  v_academy2  UUID;
  v_coach1    UUID;  v_coach2    UUID;
  v_agent1    UUID;  v_agent2    UUID;
  v_c1 UUID; v_c2 UUID; v_c3 UUID; v_c4 UUID; v_c5 UUID; v_c6 UUID;
  p1 UUID; p2 UUID; p3 UUID; p4 UUID; p5 UUID;
  p6 UUID; p7 UUID; p8 UUID; p9 UUID; p10 UUID;

  -- Spread posts across recent weeks (mix of old + new)
  d1  TIMESTAMPTZ := NOW() - INTERVAL '42 days';   -- 6 weeks ago
  d2  TIMESTAMPTZ := NOW() - INTERVAL '35 days';   -- 5 weeks ago
  d3  TIMESTAMPTZ := NOW() - INTERVAL '28 days';   -- 4 weeks ago
  d4  TIMESTAMPTZ := NOW() - INTERVAL '21 days';   -- 3 weeks ago
  d5  TIMESTAMPTZ := NOW() - INTERVAL '14 days';   -- 2 weeks ago
  d6  TIMESTAMPTZ := NOW() - INTERVAL '7 days';    -- 1 week ago
  d7  TIMESTAMPTZ := NOW() - INTERVAL '3 days';    -- 3 days ago
  d8  TIMESTAMPTZ := NOW() - INTERVAL '1 day';     -- yesterday
  d9  TIMESTAMPTZ := NOW() - INTERVAL '12 hours';  -- 12 hours ago
  d10 TIMESTAMPTZ := NOW() - INTERVAL '2 hours';   -- 2 hours ago (most recent)

BEGIN
  -- Pick authors from real active profiles
  SELECT id INTO v_academy1 FROM public.profiles WHERE role = 'academy' AND status = 'active' ORDER BY created_at LIMIT 1 OFFSET 0;
  SELECT id INTO v_academy2 FROM public.profiles WHERE role = 'academy' AND status = 'active' ORDER BY created_at LIMIT 1 OFFSET 1;
  SELECT id INTO v_coach1   FROM public.profiles WHERE role = 'coach'   AND status = 'active' ORDER BY created_at LIMIT 1 OFFSET 0;
  SELECT id INTO v_coach2   FROM public.profiles WHERE role = 'coach'   AND status = 'active' ORDER BY created_at LIMIT 1 OFFSET 1;
  SELECT id INTO v_agent1   FROM public.profiles WHERE role = 'agent'   AND status = 'active' ORDER BY created_at LIMIT 1 OFFSET 0;
  SELECT id INTO v_agent2   FROM public.profiles WHERE role = 'agent'   AND status = 'active' ORDER BY created_at LIMIT 1 OFFSET 1;

  -- Fallback to admin if roles not populated yet
  v_academy1 := COALESCE(v_academy1, (SELECT id FROM public.profiles WHERE role = 'super_admin' LIMIT 1));
  v_academy2 := COALESCE(v_academy2, v_academy1);
  v_coach1   := COALESCE(v_coach1, v_academy1);
  v_coach2   := COALESCE(v_coach2, v_coach1);
  v_agent1   := COALESCE(v_agent1, v_academy1);
  v_agent2   := COALESCE(v_agent2, v_agent1);

  -- Commenters / likers — spread across all active profiles
  SELECT id INTO v_c1 FROM public.profiles WHERE status = 'active' ORDER BY created_at LIMIT 1 OFFSET 0;
  SELECT id INTO v_c2 FROM public.profiles WHERE status = 'active' ORDER BY created_at LIMIT 1 OFFSET 1;
  SELECT id INTO v_c3 FROM public.profiles WHERE status = 'active' ORDER BY created_at LIMIT 1 OFFSET 2;
  SELECT id INTO v_c4 FROM public.profiles WHERE status = 'active' ORDER BY created_at LIMIT 1 OFFSET 3;
  SELECT id INTO v_c5 FROM public.profiles WHERE status = 'active' ORDER BY created_at LIMIT 1 OFFSET 4;
  SELECT id INTO v_c6 FROM public.profiles WHERE status = 'active' ORDER BY created_at LIMIT 1 OFFSET 5;

  -- Delete previous demo posts to allow clean re-run
  DELETE FROM public.feed_posts WHERE content LIKE 'Great turnout at today''s open trial%';
  DELETE FROM public.feed_posts WHERE content LIKE 'Watched an U16 fixture yesterday%';
  DELETE FROM public.feed_posts WHERE content LIKE 'Reminder: pre-season training resumes Monday%';
  DELETE FROM public.feed_posts WHERE content LIKE 'Our regional scouting network keeps turning up%';
  DELETE FROM public.feed_posts WHERE content LIKE 'Looking for talented young goalkeepers%';
  DELETE FROM public.feed_posts WHERE content LIKE 'Scouting report: watched a very promising left-back%';
  DELETE FROM public.feed_posts WHERE content LIKE 'Just wrapped up contract renewal talks%';
  DELETE FROM public.feed_posts WHERE content LIKE 'Proud to partner with a local secondary school%';
  DELETE FROM public.feed_posts WHERE content LIKE 'Clean sweep at this weekend''s tournament%';
  DELETE FROM public.feed_posts WHERE content LIKE 'Player development update%';

  -- ─── POST 1 — 6 weeks ago (PINNED) ──────────────────────────────────────────
  INSERT INTO public.feed_posts
    (id, author_id, content, visibility, status, sport, is_pinned, likes_count, comments_count, created_at)
  VALUES (gen_random_uuid(), v_academy1,
    'Great turnout at today''s open trial. Over 60 players came through, and our coaching staff will be following up with a shortlist by the end of the week.',
    'public', 'published', 'football', TRUE, 5, 3, d1)
  RETURNING id INTO p1;

  -- ─── POST 2 — 5 weeks ago ────────────────────────────────────────────────────
  INSERT INTO public.feed_posts
    (id, author_id, content, visibility, status, sport, likes_count, comments_count, created_at)
  VALUES (gen_random_uuid(), v_coach1,
    'Watched an U16 fixture yesterday that had everything: composure on the ball, quick transitions, and a last-minute winner. Football at its best.',
    'public', 'published', 'football', 5, 3, d2)
  RETURNING id INTO p2;

  -- ─── POST 3 — 4 weeks ago ────────────────────────────────────────────────────
  INSERT INTO public.feed_posts
    (id, author_id, content, visibility, status, sport, likes_count, comments_count, created_at)
  VALUES (gen_random_uuid(), v_coach2,
    'Reminder: pre-season training resumes Monday at 8am. Please bring both home and away kits — we''ll be doing fitness testing followed by a small-sided match.',
    'public', 'published', 'football', 5, 3, d3)
  RETURNING id INTO p3;

  -- ─── POST 4 — 3 weeks ago ────────────────────────────────────────────────────
  INSERT INTO public.feed_posts
    (id, author_id, content, visibility, status, sport, likes_count, comments_count, created_at)
  VALUES (gen_random_uuid(), v_agent1,
    'Our regional scouting network keeps turning up hidden gems. This week we identified two centre-backs and a winger worth a closer look ahead of trials.',
    'public', 'published', 'football', 5, 3, d4)
  RETURNING id INTO p4;

  -- ─── POST 5 — 2 weeks ago ────────────────────────────────────────────────────
  INSERT INTO public.feed_posts
    (id, author_id, content, visibility, status, sport, likes_count, comments_count, created_at)
  VALUES (gen_random_uuid(), v_academy1,
    'Looking for talented young goalkeepers aged 15–17 for an upcoming trial camp. Get in touch if you or someone you coach might be a good fit.',
    'public', 'published', 'football', 5, 3, d5)
  RETURNING id INTO p5;

  -- ─── POST 6 — 1 week ago ─────────────────────────────────────────────────────
  INSERT INTO public.feed_posts
    (id, author_id, content, visibility, status, sport, likes_count, comments_count, created_at)
  VALUES (gen_random_uuid(), v_academy2,
    'Clean sweep at this weekend''s tournament — undefeated with the best defensive record in the bracket. Incredibly proud of the squad''s focus and discipline.',
    'public', 'published', 'football', 5, 3, d6)
  RETURNING id INTO p6;

  -- ─── POST 7 — 3 days ago ─────────────────────────────────────────────────────
  INSERT INTO public.feed_posts
    (id, author_id, content, visibility, status, sport, likes_count, comments_count, created_at)
  VALUES (gen_random_uuid(), v_coach1,
    'Scouting report: watched a very promising left-back this weekend — excellent recovery pace, reads the game well, and already comfortable playing out from the back at just 17 years old.',
    'public', 'published', 'football', 5, 3, d7)
  RETURNING id INTO p7;

  -- ─── POST 8 — yesterday ──────────────────────────────────────────────────────
  INSERT INTO public.feed_posts
    (id, author_id, content, visibility, status, sport, likes_count, comments_count, created_at)
  VALUES (gen_random_uuid(), v_agent1,
    'Just wrapped up contract renewal talks with one of our academy''s most consistent performers. Excited to see her continue developing with us next season.',
    'public', 'published', 'football', 5, 3, d8)
  RETURNING id INTO p8;

  -- ─── POST 9 — 12 hours ago ───────────────────────────────────────────────────
  INSERT INTO public.feed_posts
    (id, author_id, content, visibility, status, sport, likes_count, comments_count, created_at)
  VALUES (gen_random_uuid(), v_academy2,
    'Proud to partner with a local secondary school to give more students access to structured football coaching twice a week.',
    'public', 'published', 'football', 5, 3, d9)
  RETURNING id INTO p9;

  -- ─── POST 10 — 2 hours ago (most recent) ─────────────────────────────────────
  INSERT INTO public.feed_posts
    (id, author_id, content, visibility, status, sport, likes_count, comments_count, created_at)
  VALUES (gen_random_uuid(), v_coach2,
    'Player development update: our performance team rolled out individual shooting and recovery plans for every player on the roster. The improvement in one-on-one duels this week has been noticeable.',
    'public', 'published', 'football', 5, 3, d10)
  RETURNING id INTO p10;

  -- ─── COMMENTS ────────────────────────────────────────────────────────────────
  INSERT INTO public.post_comments (feed_post_id, user_id, body, created_at) VALUES
    -- Post 1
    (p1, v_c2, 'Fantastic to see the hard work paying off.', d1 + INTERVAL '30 min'),
    (p1, v_c3, 'So proud of this progress.',                 d1 + INTERVAL '1 hour'),
    (p1, v_c4, 'So proud of this progress.',                 d1 + INTERVAL '2 hours'),
    -- Post 2
    (p2, v_c5, 'Excellent update, thanks for sharing.',      d2 + INTERVAL '30 min'),
    (p2, v_c3, 'Great news, well deserved!',                 d2 + INTERVAL '1 hour'),
    (p2, v_c1, 'Really impressive work from the whole squad.', d2 + INTERVAL '2 hours'),
    -- Post 3
    (p3, v_c5, 'Fantastic to see the hard work paying off.', d3 + INTERVAL '30 min'),
    (p3, v_c2, 'Amazing effort from everyone involved.',     d3 + INTERVAL '1 hour'),
    (p3, v_c3, 'Amazing effort from everyone involved.',     d3 + INTERVAL '2 hours'),
    -- Post 4
    (p4, v_c2, 'Amazing effort from everyone involved.',     d4 + INTERVAL '30 min'),
    (p4, v_c4, 'Would love to know more details about this.', d4 + INTERVAL '1 hour'),
    (p4, v_agent1, 'Keep up the great work!',               d4 + INTERVAL '2 hours'),
    -- Post 5
    (p5, v_c4, 'Amazing effort from everyone involved.',     d5 + INTERVAL '30 min'),
    (p5, v_coach1, 'Would love to know more details about this.', d5 + INTERVAL '1 hour'),
    (p5, v_agent1, 'Really impressive work from the whole squad.', d5 + INTERVAL '2 hours'),
    -- Post 6
    (p6, v_c5, 'So proud of this progress.',                 d6 + INTERVAL '30 min'),
    (p6, v_c6, 'This is exactly the kind of progress we love to see.', d6 + INTERVAL '1 hour'),
    (p6, v_c1, 'Great news, well deserved!',                 d6 + INTERVAL '2 hours'),
    -- Post 7
    (p7, v_c6, 'Keep up the great work!',                    d7 + INTERVAL '30 min'),
    (p7, v_academy1, 'That is a huge step forward.',         d7 + INTERVAL '1 hour'),
    (p7, v_c3, 'Really impressive work from the whole squad.', d7 + INTERVAL '2 hours'),
    -- Post 8
    (p8, v_c2, 'Brilliant news for the academy.',            d8 + INTERVAL '30 min'),
    (p8, v_c3, 'Fantastic to see the hard work paying off.', d8 + INTERVAL '1 hour'),
    (p8, v_c5, 'Keep up the great work!',                    d8 + INTERVAL '2 hours'),
    -- Post 9
    (p9, v_c6, 'Looking forward to seeing more like this.',  d9 + INTERVAL '30 min'),
    (p9, v_coach1, 'That is a huge step forward.',           d9 + INTERVAL '1 hour'),
    (p9, v_c5, 'Excellent update, thanks for sharing.',      d9 + INTERVAL '2 hours'),
    -- Post 10
    (p10, v_academy1, 'Amazing effort from everyone involved.', d10 + INTERVAL '30 min'),
    (p10, v_coach1,   'Amazing effort from everyone involved.', d10 + INTERVAL '1 hour'),
    (p10, v_c1,       'Keep up the great work!',               d10 + INTERVAL '2 hours');

  -- ─── LIKES (5 unique users per post) ─────────────────────────────────────────
  INSERT INTO public.post_likes (feed_post_id, user_id, created_at)
  SELECT
    unnest(ARRAY[
      p1,p1,p1,p1,p1,  p2,p2,p2,p2,p2,  p3,p3,p3,p3,p3,
      p4,p4,p4,p4,p4,  p5,p5,p5,p5,p5,  p6,p6,p6,p6,p6,
      p7,p7,p7,p7,p7,  p8,p8,p8,p8,p8,  p9,p9,p9,p9,p9,
      p10,p10,p10,p10,p10
    ]),
    unnest(ARRAY[
      v_c1,v_c2,v_c3,v_c4,v_c5,
      v_c2,v_c3,v_c4,v_c5,v_c6,
      v_c1,v_c3,v_c4,v_c5,v_c6,
      v_c1,v_c2,v_c4,v_c5,v_c6,
      v_c1,v_c2,v_c3,v_c5,v_c6,
      v_c1,v_c2,v_c3,v_c4,v_c6,
      v_c2,v_c3,v_c4,v_c5,v_c6,
      v_c1,v_c3,v_c4,v_c5,v_c6,
      v_c1,v_c2,v_c3,v_c4,v_c6,
      v_c1,v_c2,v_c3,v_c4,v_c5
    ]),
    NOW() - INTERVAL '1 hour'
  ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Feed seeded: 10 posts (6 weeks → 2 hours ago), 30 comments, 50 likes. Post 1 is pinned.';
END $$;

-- Verify
SELECT
  left(fp.content, 60) AS post_preview,
  fp.is_pinned,
  fp.likes_count,
  fp.comments_count,
  to_char(fp.created_at, 'DD Mon YYYY HH24:MI') AS posted_at,
  p.role AS author_role
FROM public.feed_posts fp
JOIN public.profiles p ON p.id = fp.author_id
WHERE fp.status = 'published'
ORDER BY fp.is_pinned DESC, fp.created_at DESC;
