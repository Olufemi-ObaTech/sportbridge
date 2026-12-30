-- =============================================================================
-- Fix infinite recursion in profiles RLS policies
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Drop ALL existing profiles policies first
DROP POLICY IF EXISTS "profiles: public basic"    ON public.profiles;
DROP POLICY IF EXISTS "profiles: own row"         ON public.profiles;
DROP POLICY IF EXISTS "profiles: admin all"       ON public.profiles;
DROP POLICY IF EXISTS "profiles: verified see all" ON public.profiles;

-- Also drop any old ones that may exist
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile"       ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile"            ON public.profiles;
DROP POLICY IF EXISTS "Admin full access"                       ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_own"                     ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_public"                  ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own"                     ON public.profiles;
DROP POLICY IF EXISTS "profiles_admin"                          ON public.profiles;

-- ─── Recreate without recursion ──────────────────────────────────────────────
-- Use auth.jwt() to check admin role — avoids querying profiles inside profiles policy

-- 1. Anyone can read active profiles
CREATE POLICY "profiles: public read" ON public.profiles
  FOR SELECT
  USING (status = 'active');

-- 2. Authenticated users can read their own profile (even if inactive)
CREATE POLICY "profiles: read own" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

-- 3. Users can update their own profile
CREATE POLICY "profiles: update own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 4. Users can insert their own profile
CREATE POLICY "profiles: insert own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());

-- 5. Admins can do everything — using auth.jwt() to avoid recursion
CREATE POLICY "profiles: admin all" ON public.profiles
  FOR ALL TO authenticated
  USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('super_admin', 'admin')
    OR
    (auth.jwt() -> 'user_metadata' ->> 'role') IN ('super_admin', 'admin')
  );

-- ─── Set admin role in JWT metadata so policy works ──────────────────────────
UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data || '{"role": "super_admin"}'
WHERE email = 'sportbridge.online@gmail.com';

-- ─── Verify ──────────────────────────────────────────────────────────────────
SELECT schemaname, tablename, policyname, cmd
FROM pg_policies
WHERE tablename = 'profiles'
ORDER BY policyname;
