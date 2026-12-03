-- =============================================================================
-- SportBridge — Fix Admin Login
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Step 1: Reset password
UPDATE auth.users
SET 
  encrypted_password = crypt('Floormate@23', gen_salt('bf')),
  email_confirmed_at = NOW(),
  confirmation_token = '',
  recovery_token     = '',
  updated_at         = NOW()
WHERE email = 'sportbridge.online@gmail.com';

-- Step 2: Ensure profile is super_admin
UPDATE public.profiles
SET
  role                = 'super_admin',
  verification_status = 'verified',
  status              = 'active',
  updated_at          = NOW()
WHERE email = 'sportbridge.online@gmail.com';

-- Step 3: Verify everything
SELECT
  u.id,
  u.email,
  u.email_confirmed_at,
  u.updated_at,
  p.role,
  p.status,
  p.verification_status
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE u.email = 'sportbridge.online@gmail.com';
