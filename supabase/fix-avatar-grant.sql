-- =============================================================================
-- Grant avatar_path column to anon so community section can show profile images
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Allow anon to read avatar_path from profiles (needed for community section)
GRANT SELECT (id, full_name, role, status, verification_status, avatar_path, sport, created_at)
ON public.profiles TO anon, authenticated;

-- Also grant primary_photo_path on players to anon (needed for player search)
-- (Already granted in schema.sql but re-confirming)
GRANT SELECT (id, display_name, position, age, country, nationality, is_public,
  primary_photo_path, availability, preferred_foot, foot, current_club,
  views_count, profile_id, sport, age_group, region, stats, gender, height_cm, weight_kg)
ON public.players TO anon, authenticated;

-- Verify
SELECT grantee, table_name, column_name, privilege_type
FROM information_schema.role_column_grants
WHERE table_name IN ('profiles','players')
  AND column_name IN ('avatar_path','primary_photo_path')
  AND grantee IN ('anon','authenticated')
ORDER BY table_name, grantee;
