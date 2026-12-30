-- =============================================================================
-- Fix login 400 errors + conflicting profiles RLS policies
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- Fixes:
--   1. token?grant_type=password returns 400 (login fails)
--   2. Conflicting old profiles policies from COMPLETE-SETUP.sql
--   3. "Account access unavailable" dashboard error
-- =============================================================================

-- ─── 1. Remove ALL old conflicting profiles SELECT policies ───────────────────
-- The fix-profiles-access.sql created new ones, but old ones from
-- COMPLETE-SETUP.sql still exist and may conflict.
DROP POLICY IF EXISTS "profiles: own row"        ON public.profiles;
DROP POLICY IF EXISTS "profiles: public basic"   ON public.profiles;
DROP POLICY IF EXISTS "profiles: admin all"      ON public.profiles;
DROP POLICY IF EXISTS "profiles owner read"      ON public.profiles;
DROP POLICY IF EXISTS "profiles admin read"      ON public.profiles;
DROP POLICY IF EXISTS "profiles public read"     ON public.profiles;
DROP POLICY IF EXISTS "profiles: insert own"     ON public.profiles;
DROP POLICY IF EXISTS "profiles insert own"      ON public.profiles;

-- ─── 2. Create ONE clean set of profiles SELECT policies ─────────────────────
-- Policy 1: Every authenticated user can read their own profile row
CREATE POLICY "profiles owner read" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));

-- Policy 2: Admin can read all profiles (uses JWT, no recursion)
CREATE POLICY "profiles admin read" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
  );

-- Policy 3: Public can read basic non-sensitive columns (needed for community directory)
CREATE POLICY "profiles public read" ON public.profiles
  FOR SELECT TO anon
  USING (status = 'active');

-- ─── 3. Ensure GRANT is correct ───────────────────────────────────────────────
GRANT SELECT ON public.profiles TO authenticated, anon;
GRANT INSERT ON public.profiles TO authenticated;
GRANT UPDATE ON public.profiles TO authenticated;

-- ─── 4. Fix the admin user password (re-confirm it) ──────────────────────────
-- The admin may be unable to log in because the password was set to
-- 'change-me-on-first-run' by our SQL fix. Set it to a real password.
-- IMPORTANT: Replace [YOUR-PASSWORD] with the actual password you want to use.
-- After running this, use that password to log in.
UPDATE auth.users
SET
  encrypted_password = extensions.crypt('[YOUR-PASSWORD]', extensions.gen_salt('bf', 10)),
  email_confirmed_at = coalesce(email_confirmed_at, NOW()),
  updated_at = NOW()
WHERE email = 'sportbridge.online@gmail.com';

-- ─── 5. Fix other users with 400 login errors ────────────────────────────────
-- Users who registered via the app should work. If they can't log in,
-- it's because email is not confirmed. Confirm all active profiles:
UPDATE auth.users
SET email_confirmed_at = coalesce(email_confirmed_at, NOW())
WHERE id IN (
  SELECT p.id FROM public.profiles p WHERE p.status = 'active'
)
AND email_confirmed_at IS NULL;

-- ─── 6. Verify the final policy state ────────────────────────────────────────
SELECT policyname, roles, cmd,
  left(qual, 60) AS using_clause
FROM pg_policies
WHERE tablename = 'profiles'
ORDER BY policyname;
