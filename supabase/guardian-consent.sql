-- ============================================================
-- Guardian consent columns for minor player profiles
-- RUN THIS IN YOUR SUPABASE SQL EDITOR when ready.
-- DO NOT run against production without review.
-- ============================================================

-- Add guardian consent fields to the players table
ALTER TABLE players
  ADD COLUMN IF NOT EXISTS guardian_consent_confirmed boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS guardian_name  text,
  ADD COLUMN IF NOT EXISTS guardian_email text;

-- Comment
COMMENT ON COLUMN players.guardian_consent_confirmed IS 'True when parent/guardian has confirmed consent for this minor player account.';
COMMENT ON COLUMN players.guardian_name  IS 'Name of parent or guardian (collected during verification for U13/U15/U17).';
COMMENT ON COLUMN players.guardian_email IS 'Email of parent or guardian — stored privately, never shown publicly.';

-- RLS: guardian fields are only readable by the player owner and admins.
-- (Assumes you already have an RLS policy on the players table.)
-- If you use a permissive select policy, add a column-level restriction
-- or move guardian data to a separate private table.

-- Example: prevent other users reading guardian data via a view
CREATE OR REPLACE VIEW public_player_profiles AS
  SELECT
    id, display_name, position, secondary_position,
    age, age_group, country, nationality, region,
    bio, is_public, sport, gender, foot, preferred_foot,
    height_cm, weight_kg, current_club, achievements,
    linkedin, views_count, availability, stats,
    primary_photo_path, profile_id, created_at, updated_at
    -- guardian_name, guardian_email are intentionally excluded
  FROM players;

COMMENT ON VIEW public_player_profiles IS 'Public-safe player columns — excludes guardian contact data.';
