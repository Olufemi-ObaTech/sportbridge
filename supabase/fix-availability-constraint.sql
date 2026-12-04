-- =============================================================================
-- Fix availability constraint + update existing values to 2027
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Drop old constraint
ALTER TABLE public.players DROP CONSTRAINT IF EXISTS players_availability_check;

-- Add updated constraint with 2027 values
ALTER TABLE public.players ADD CONSTRAINT players_availability_check
  CHECK (availability IN (
    'available_now',
    'available_jan_2027',
    'available_jul_2027',
    'under_contract'
  ));

-- Update any existing rows with old 2026 values
UPDATE public.players SET availability = 'available_jan_2027' WHERE availability = 'available_jan_2026';
UPDATE public.players SET availability = 'available_jul_2027' WHERE availability = 'available_jul_2026';
-- Map old free-text values to valid ones
UPDATE public.players SET availability = 'available_now'   WHERE availability IN ('Free Agent','Released','Trial Period','free_agent');
UPDATE public.players SET availability = 'under_contract'  WHERE availability IN ('Under Contract','On Loan','Contract Expiring (6 months)','Contract Expiring (1 year)','under contract');
-- Set null/unknown values to available_now
UPDATE public.players SET availability = 'available_now'   WHERE availability IS NULL OR availability NOT IN ('available_now','available_jan_2027','available_jul_2027','under_contract');

-- Verify
SELECT availability, COUNT(*) FROM public.players GROUP BY availability ORDER BY availability;
