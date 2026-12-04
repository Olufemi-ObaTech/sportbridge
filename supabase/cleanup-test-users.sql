-- =============================================================================
-- Cleanup all test users before running seed-60-users.sql
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Disable foreign key checks temporarily
SET session_replication_role = replica;

-- Delete from dependent tables first
DELETE FROM public.players WHERE profile_id IN (
  SELECT id FROM public.profiles WHERE email LIKE '%@sportbridge.test'
);

DELETE FROM public.coach_profiles WHERE profile_id IN (
  SELECT id FROM public.profiles WHERE email LIKE '%@sportbridge.test'
);

DELETE FROM public.agent_profiles WHERE profile_id IN (
  SELECT id FROM public.profiles WHERE email LIKE '%@sportbridge.test'
);

DELETE FROM public.clubs WHERE owner_id IN (
  SELECT id FROM public.profiles WHERE email LIKE '%@sportbridge.test'
);

DELETE FROM public.conversations WHERE initiator_id IN (
  SELECT id FROM public.profiles WHERE email LIKE '%@sportbridge.test'
) OR recipient_id IN (
  SELECT id FROM public.profiles WHERE email LIKE '%@sportbridge.test'
);

DELETE FROM public.messages WHERE sender_id IN (
  SELECT id FROM public.profiles WHERE email LIKE '%@sportbridge.test'
);

DELETE FROM public.verification_requests WHERE user_id IN (
  SELECT id FROM public.profiles WHERE email LIKE '%@sportbridge.test'
);

-- Now delete profiles and auth.users
DELETE FROM public.profiles WHERE email LIKE '%@sportbridge.test';
DELETE FROM auth.users WHERE email LIKE '%@sportbridge.test';

-- Re-enable foreign key checks
SET session_replication_role = DEFAULT;

-- Show what's left
SELECT 
  'CLEANUP COMPLETE' AS status,
  (SELECT COUNT(*) FROM auth.users WHERE email LIKE '%@sportbridge.test') AS remaining_users;
