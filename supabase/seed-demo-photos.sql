-- =============================================================================
-- Seed demo profile photos using placeholder images
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- Uses picsum.photos (free, no license required) as placeholder images.
-- Each seed ID gives a consistent image. Dimensions: 200x200.
-- These are HTTPS URLs — no storage upload needed.
-- =============================================================================

-- ─── Update player primary_photo_path with real image URLs ───────────────────
-- (These are real, served HTTPS URLs — will display immediately)

DO $$
DECLARE
  r RECORD;
  i INT := 0;
  -- Picsum IDs for consistent person-like images (portraits)
  photo_ids INT[] := ARRAY[1005,1012,1025,1074,1077,1082,1083,338,366,433,
                            437,453,479,492,503,513,520,535,547,559,
                            577,582,593,614,625,632,643,668,679,694,
                            701,712,723,734,745,756,767,778,789,800];
BEGIN
  FOR r IN
    SELECT id FROM public.players
    WHERE (primary_photo_path IS NULL OR primary_photo_path LIKE 'seed/%')
      AND is_public = TRUE
    ORDER BY created_at
    LIMIT 40
  LOOP
    i := i + 1;
    UPDATE public.players
    SET primary_photo_path = 'https://picsum.photos/id/' || photo_ids[i] || '/200/200'
    WHERE id = r.id;
  END LOOP;
END $$;

-- ─── Update coach photo_path ──────────────────────────────────────────────────
DO $$
DECLARE
  r RECORD;
  i INT := 0;
  photo_ids INT[] := ARRAY[1012,1025,1074,338,366,433,437,453,479,492,
                            503,513,520,535,547,559,577,582,593,614,625];
BEGIN
  FOR r IN
    SELECT id FROM public.coach_profiles
    WHERE (photo_path IS NULL OR photo_path LIKE 'seed/%')
    ORDER BY created_at
    LIMIT 21
  LOOP
    i := i + 1;
    UPDATE public.coach_profiles
    SET photo_path = 'https://picsum.photos/id/' || photo_ids[i] || '/200/200'
    WHERE id = r.id;
  END LOOP;
END $$;

-- ─── Update agent photo_path ──────────────────────────────────────────────────
DO $$
DECLARE
  r RECORD;
  i INT := 0;
  photo_ids INT[] := ARRAY[1005,1082,1083,632,643,668,679,694,701,712,
                            723,734,745,756,767,778,789,800,814,823];
BEGIN
  FOR r IN
    SELECT id FROM public.agent_profiles
    WHERE (photo_path IS NULL OR photo_path LIKE 'seed/%')
    ORDER BY created_at
    LIMIT 20
  LOOP
    i := i + 1;
    UPDATE public.agent_profiles
    SET photo_path = 'https://picsum.photos/id/' || photo_ids[i] || '/200/200'
    WHERE id = r.id;
  END LOOP;
END $$;

-- ─── Update profiles avatar_path for all demo accounts ───────────────────────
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
    SELECT id FROM public.profiles
    WHERE (avatar_path IS NULL OR avatar_path LIKE 'seed/%')
      AND role != 'super_admin'
      AND status = 'active'
    ORDER BY created_at
    LIMIT 50
  LOOP
    i := i + 1;
    UPDATE public.profiles
    SET avatar_path = 'https://picsum.photos/id/' || photo_ids[i] || '/200/200'
    WHERE id = r.id;
  END LOOP;
END $$;

-- ─── Clean up bad media_assets (seed/ paths that don't exist) ────────────────
-- Remove media assets that have placeholder URLs that don't load
DELETE FROM public.media_assets
WHERE url LIKE 'seed/%'
  AND asset_type IN ('image', 'video', 'youtube');

-- ─── Verify ──────────────────────────────────────────────────────────────────
SELECT
  'players' AS type,
  COUNT(*) FILTER (WHERE primary_photo_path LIKE 'https://%') AS with_photo,
  COUNT(*) FILTER (WHERE primary_photo_path IS NULL OR primary_photo_path NOT LIKE 'https://%') AS without_photo
FROM public.players WHERE is_public = TRUE
UNION ALL
SELECT
  'coaches',
  COUNT(*) FILTER (WHERE photo_path LIKE 'https://%'),
  COUNT(*) FILTER (WHERE photo_path IS NULL OR photo_path NOT LIKE 'https://%')
FROM public.coach_profiles
UNION ALL
SELECT
  'agents',
  COUNT(*) FILTER (WHERE photo_path LIKE 'https://%'),
  COUNT(*) FILTER (WHERE photo_path IS NULL OR photo_path NOT LIKE 'https://%')
FROM public.agent_profiles
UNION ALL
SELECT
  'profiles',
  COUNT(*) FILTER (WHERE avatar_path LIKE 'https://%'),
  COUNT(*) FILTER (WHERE avatar_path IS NULL OR avatar_path NOT LIKE 'https://%')
FROM public.profiles WHERE role != 'super_admin' AND status = 'active';
