-- =============================================================================
-- Fix Members Directory — ensure all seeded users are visible
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Make all test coach profiles public
UPDATE public.coach_profiles SET is_public = true
WHERE user_id IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');

-- Make all test agent profiles public  
UPDATE public.agent_profiles SET is_public = true
WHERE user_id IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');

-- Make all test clubs active
UPDATE public.clubs SET status = 'active'
WHERE owner_id IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');

-- Make all test players public
UPDATE public.players SET is_public = true
WHERE profile_id IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');

-- Ensure all test profiles are active
UPDATE public.profiles SET status = 'active'
WHERE email LIKE '%@sportbridge.test';

-- Verify
SELECT role, COUNT(*) FROM public.profiles 
WHERE email LIKE '%@sportbridge.test' 
GROUP BY role ORDER BY role;
