-- =============================================================================
-- SportBridge — Make Admin Account
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Step 1: Confirm email in auth.users (bypass email confirmation)
UPDATE auth.users
SET
  email_confirmed_at = COALESCE(email_confirmed_at, now()),
  confirmation_token = '',
  recovery_token     = '',
  updated_at         = now()
WHERE email = 'sportbridge.online@gmail.com';

-- Step 2: Set super_admin role in profiles
-- (profile may not exist yet if they just registered — use INSERT ... ON CONFLICT)
INSERT INTO public.profiles (id, email, full_name, role, verification_status, status, updated_at)
SELECT 
  id,
  'sportbridge.online@gmail.com',
  'SportBridge Admin',
  'super_admin',
  'verified',
  'active',
  now()
FROM auth.users
WHERE email = 'sportbridge.online@gmail.com'
ON CONFLICT (id) DO UPDATE SET
  role                = 'super_admin',
  verification_status = 'verified',
  status              = 'active',
  full_name           = COALESCE(public.profiles.full_name, 'SportBridge Admin'),
  updated_at          = now();

-- Step 3: Confirm everything worked
SELECT
  u.id,
  u.email,
  u.email_confirmed_at,
  p.role,
  p.status,
  p.verification_status
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE u.email = 'sportbridge.online@gmail.com';
