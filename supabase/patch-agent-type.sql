-- =============================================================================
-- SportBridge — patch-agent-type.sql
-- Adds agent_type sub-role column to agent_profiles table
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

ALTER TABLE public.agent_profiles
  ADD COLUMN IF NOT EXISTS agent_type text;

-- Verify
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'agent_profiles'
  AND column_name = 'agent_type';
