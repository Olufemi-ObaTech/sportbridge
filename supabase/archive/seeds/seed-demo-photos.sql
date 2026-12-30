-- =============================================================================
-- SportBridge — Seed Demo Account Photos using real picsum.photos URLs
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- Updates demo accounts ONLY (email LIKE %@sportbridge.test/demo)
-- Uses https://picsum.photos URLs — no storage upload required.
-- Safe to re-run (uses WHERE conditions to avoid overwriting real user photos).
-- =============================================================================

-- ─── 1. Player primary_photo_path (demo accounts only) ───────────────────────
DO $$
DECLARE
  r RECORD;
  i INT := 0;
  photo_ids INT[] := ARRAY[1005,1012,1025,1074,1077,1082,1083,338,366,433,
                            437,453,479,492,503,513,520,535,547,559,
                            577,582,593,614,625,632,643,668,679,694,
                            701,712,723,734,745,756,767,778,789,800];
BEGIN
  FOR r IN
    SELECT p.id
    FROM public.players p
    JOIN public.profiles pr ON pr.id = p.profile_id
    WHERE (pr.email LIKE '%@sportbridge.test'
        OR pr.email LIKE '%@sportbridge.demo'
        OR pr.email LIKE '%@sportbridge.online.demo')
      AND (p.primary_photo_path IS NULL
        OR p.primary_photo_path LIKE 'seed/%'
        OR p.primary_photo_path = '')
    ORDER BY p.created_at
    LIMIT 40
  LOOP
    i := i + 1;
    UPDATE public.players
    SET primary_photo_path = 'https://picsum.photos/id/' || photo_ids[i] || '/200/200'
    WHERE id = r.id;
  END LOOP;
  RAISE NOTICE 'Updated % player photos', i;
END $$;

-- ─── 2. Coach photo_path (demo accounts only) ────────────────────────────────
DO $$
DECLARE
  r RECORD;
  i INT := 0;
  photo_ids INT[] := ARRAY[1012,1025,1074,338,366,433,437,453,479,492,
                            503,513,520,535,547,559,577,582,593,614,625];
BEGIN
  FOR r IN
    SELECT c.id
    FROM public.coach_profiles c
    JOIN public.profiles pr ON pr.id = c.user_id
    WHERE (pr.email LIKE '%@sportbridge.test'
        OR pr.email LIKE '%@sportbridge.demo'
        OR pr.email LIKE '%@sportbridge.online.demo')
      AND (c.photo_path IS NULL
        OR c.photo_path LIKE 'seed/%'
        OR c.photo_path = '')
    ORDER BY c.created_at
    LIMIT 25
  LOOP
    i := i + 1;
    UPDATE public.coach_profiles
    SET photo_path = 'https://picsum.photos/id/' || photo_ids[i] || '/200/200'
    WHERE id = r.id;
  END LOOP;
  RAISE NOTICE 'Updated % coach photos', i;
END $$;

-- ─── 3. Agent photo_path (demo accounts only) ────────────────────────────────
DO $$
DECLARE
  r RECORD;
  i INT := 0;
  photo_ids INT[] := ARRAY[1005,1082,1083,632,643,668,679,694,701,712,
                            723,734,745,756,767,778,789,800,814,823];
BEGIN
  FOR r IN
    SELECT a.id
    FROM public.agent_profiles a
    JOIN public.profiles pr ON pr.id = a.user_id
    WHERE (pr.email LIKE '%@sportbridge.test'
        OR pr.email LIKE '%@sportbridge.demo'
        OR pr.email LIKE '%@sportbridge.online.demo')
      AND (a.photo_path IS NULL
        OR a.photo_path LIKE 'seed/%'
        OR a.photo_path = '')
    ORDER BY a.created_at
    LIMIT 20
  LOOP
    i := i + 1;
    UPDATE public.agent_profiles
    SET photo_path = 'https://picsum.photos/id/' || photo_ids[i] || '/200/200'
    WHERE id = r.id;
  END LOOP;
  RAISE NOTICE 'Updated % agent photos', i;
END $$;

-- ─── 4. Profile avatar_path for all demo accounts ────────────────────────────
DO $$
DECLARE
  r RECORD;
  i INT := 0;
  photo_ids INT[] := ARRAY[1005,1012,1025,1074,1077,1082,1083,338,366,433,
                            437,453,479,492,503,513,520,535,547,559,
                            577,582,593,614,625,632,643,668,679,694,
                            701,712,723,734,745,756,767,778,789,800,
                            814,823,836,847,858,869,880,891,900,910];
BEGIN
  FOR r IN
    SELECT id
    FROM public.profiles
    WHERE (email LIKE '%@sportbridge.test'
        OR email LIKE '%@sportbridge.demo'
        OR email LIKE '%@sportbridge.online.demo')
      AND role != 'super_admin'
      AND status = 'active'
      AND (avatar_path IS NULL
        OR avatar_path LIKE 'seed/%'
        OR avatar_path = '')
    ORDER BY created_at
    LIMIT 50
  LOOP
    i := i + 1;
    UPDATE public.profiles
    SET avatar_path = 'https://picsum.photos/id/' || photo_ids[i] || '/200/200'
    WHERE id = r.id;
  END LOOP;
  RAISE NOTICE 'Updated % profile avatars', i;
END $$;

-- ─── 5. Admin avatar — use a professional placeholder ────────────────────────
-- Set to a consistent portrait (picsum id 1) — replace with real photo later
UPDATE public.profiles
SET avatar_path = 'https://picsum.photos/id/1/200/200'
WHERE email = 'sportbridge.online@gmail.com'
  AND (avatar_path IS NULL OR avatar_path LIKE 'seed/%' OR avatar_path = '');

-- ─── 6. Remove broken media_assets with seed/ paths (demo accounts only) ─────
-- Column is storage_path (not url) — schema.sql confirmed
DELETE FROM public.media_assets ma
WHERE ma.storage_path LIKE 'seed/%'
  AND EXISTS (
    SELECT 1 FROM public.players p
    JOIN public.profiles pr ON pr.id = p.profile_id
    WHERE p.id = ma.player_id
      AND (pr.email LIKE '%@sportbridge.test'
        OR pr.email LIKE '%@sportbridge.demo'
        OR pr.email LIKE '%@sportbridge.online.demo')
  );

-- ─── 7. Verify ───────────────────────────────────────────────────────────────
SELECT
  'players' AS entity,
  COUNT(*) FILTER (WHERE primary_photo_path LIKE 'https://%') AS with_photo,
  COUNT(*) FILTER (WHERE primary_photo_path IS NULL
    OR primary_photo_path NOT LIKE 'https://%') AS without_photo
FROM public.players WHERE is_public = TRUE
UNION ALL
SELECT 'coaches',
  COUNT(*) FILTER (WHERE photo_path LIKE 'https://%'),
  COUNT(*) FILTER (WHERE photo_path IS NULL OR photo_path NOT LIKE 'https://%')
FROM public.coach_profiles
UNION ALL
SELECT 'agents',
  COUNT(*) FILTER (WHERE photo_path LIKE 'https://%'),
  COUNT(*) FILTER (WHERE photo_path IS NULL OR photo_path NOT LIKE 'https://%')
FROM public.agent_profiles
UNION ALL
SELECT 'profiles (demo)',
  COUNT(*) FILTER (WHERE avatar_path LIKE 'https://%'),
  COUNT(*) FILTER (WHERE avatar_path IS NULL OR avatar_path NOT LIKE 'https://%')
FROM public.profiles
WHERE (email LIKE '%@sportbridge.test' OR email LIKE '%@sportbridge.demo')
  AND role != 'super_admin';
