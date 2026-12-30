-- =============================================================================
-- Seed sport images for Academy / Club profiles
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- Uses publicly available sports images (no license required for display).
-- Sets: clubs.logo_path (small square logo), clubs.cover_image_path (banner).
-- Safe to re-run — only updates clubs with NULL or empty paths.
-- =============================================================================

-- ─── Football stadium / sports imagery from picsum ───────────────────────────
-- These are consistent portrait/landscape sports-flavoured placeholder images.
-- Replace with real club crests/logos after real clubs upload their own.

DO $$
DECLARE
  r RECORD;
  i INT := 0;
  -- Logo images (square, club-badge style — consistent per club)
  logo_ids INT[] := ARRAY[
    1051, 1052, 1053, 1054, 1055, 1056, 1057, 1058, 1059, 1060,
    1061, 1062, 1063, 1064, 1065, 1066, 1067, 1068, 1069, 1070
  ];
  -- Cover/banner images (wider, stadium/pitch style)
  cover_ids INT[] := ARRAY[
    416, 417, 418, 419, 420, 421, 422, 423, 424, 425,
    426, 427, 428, 429, 430, 431, 432, 435, 436, 440
  ];
BEGIN
  FOR r IN
    SELECT c.id
    FROM public.clubs c
    JOIN public.profiles pr ON pr.id = c.owner_id
    WHERE (c.logo_path IS NULL OR c.logo_path = '' OR c.logo_path LIKE 'seed/%')
    ORDER BY c.created_at
    LIMIT 20
  LOOP
    i := i + 1;
    UPDATE public.clubs
    SET
      logo_path        = 'https://picsum.photos/id/' || logo_ids[i] || '/200/200',
      cover_image_path = 'https://picsum.photos/id/' || cover_ids[i] || '/800/300'
    WHERE id = r.id;
  END LOOP;
  RAISE NOTICE 'Updated % club logos and cover images', i;
END $$;

-- ─── Also update academy_profiles cover/logo if the table has those columns ──
-- academy_profiles stores club_id reference — the logo lives on clubs.
-- But profiles.avatar_path can carry a club badge for the academy owner.
DO $$
DECLARE
  r RECORD;
  i INT := 0;
  badge_ids INT[] := ARRAY[
    1051,1052,1053,1054,1055,1056,1057,1058,1059,1060,
    1061,1062,1063,1064,1065,1066,1067,1068,1069,1070
  ];
BEGIN
  FOR r IN
    SELECT pr.id AS profile_id
    FROM public.profiles pr
    WHERE pr.role = 'academy'
      AND pr.status = 'active'
      AND (pr.avatar_path IS NULL OR pr.avatar_path = '' OR pr.avatar_path LIKE 'seed/%')
    ORDER BY pr.created_at
    LIMIT 20
  LOOP
    i := i + 1;
    UPDATE public.profiles
    SET avatar_path = 'https://picsum.photos/id/' || badge_ids[i] || '/200/200'
    WHERE id = r.profile_id;
  END LOOP;
  RAISE NOTICE 'Updated % academy profile avatars', i;
END $$;

-- ─── Verify ───────────────────────────────────────────────────────────────────
SELECT
  c.name AS club_name,
  c.country,
  left(c.logo_path, 50)        AS logo,
  left(c.cover_image_path, 50) AS cover
FROM public.clubs c
WHERE c.logo_path LIKE 'https://%'
ORDER BY c.created_at
LIMIT 20;
