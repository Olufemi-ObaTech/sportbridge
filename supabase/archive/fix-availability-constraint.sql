-- =============================================================================
-- Fix availability constraint — supports 2026 through 2030 (Jan + Jul)
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================
ALTER TABLE public.players DROP CONSTRAINT IF EXISTS players_availability_check;
ALTER TABLE public.players ADD CONSTRAINT players_availability_check
  CHECK (availability IN (
    'available_now',
    'available_jan_2026','available_jul_2026',
    'available_jan_2027','available_jul_2027',
    'available_jan_2028','available_jul_2028',
    'available_jan_2029','available_jul_2029',
    'available_jan_2030','available_jul_2030',
    'under_contract'
  ));
-- Map legacy free-text values
UPDATE public.players SET availability = 'available_now'  WHERE availability IN ('Free Agent','Released','Trial Period','free_agent');
UPDATE public.players SET availability = 'under_contract' WHERE availability IN ('Under Contract','On Loan','Contract Expiring (6 months)','Contract Expiring (1 year)','under contract');
-- Catch-all for nulls / unknown values
UPDATE public.players SET availability = 'available_now'  WHERE availability IS NULL
  OR availability NOT IN (
    'available_now',
    'available_jan_2026','available_jul_2026',
    'available_jan_2027','available_jul_2027',
    'available_jan_2028','available_jul_2028',
    'available_jan_2029','available_jul_2029',
    'available_jan_2030','available_jul_2030',
    'under_contract'
  );
-- Verify
SELECT availability, COUNT(*) FROM public.players GROUP BY availability ORDER BY availability;
