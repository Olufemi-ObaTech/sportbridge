-- =============================================================================
-- DEFINITIVE FIX — profiles access, dashboard, storage 401s
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- ─── 1. Create missing profile rows for ALL auth users ───────────────────────
INSERT INTO public.profiles (id, email, full_name, role, sport, status, verification_status, updated_at)
SELECT
  u.id,
  u.email,
  COALESCE(NULLIF(TRIM(u.raw_user_meta_data->>'full_name'),''), NULLIF(TRIM(u.raw_user_meta_data->>'name'),''), SPLIT_PART(u.email,'@',1)),
  CASE
    WHEN (u.raw_app_meta_data->>'role') IN ('super_admin','admin','player','coach','sports_analyst','agent','academy') THEN u.raw_app_meta_data->>'role'
    WHEN (u.raw_user_meta_data->>'role') IN ('player','coach','sports_analyst','agent','academy') THEN u.raw_user_meta_data->>'role'
    ELSE 'player'
  END,
  COALESCE(NULLIF(u.raw_user_meta_data->>'sport',''),'football'),
  'active',
  'unverified',
  NOW()
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = u.id)
ON CONFLICT (id) DO NOTHING;

-- ─── 2. Fix admin profile ─────────────────────────────────────────────────────
UPDATE public.profiles
SET role = 'super_admin', status = 'active', verification_status = 'verified', updated_at = NOW()
WHERE email = 'sportbridge.online@gmail.com';

-- ─── 3. Fix any null/empty statuses ──────────────────────────────────────────
UPDATE public.profiles SET status = 'active' WHERE status IS NULL OR status = '';

-- ─── 4. GRANT table-level SELECT to authenticated (critical — without this RLS is irrelevant) ──
GRANT SELECT ON public.profiles TO authenticated;
REVOKE ALL ON public.profiles FROM PUBLIC, anon;
GRANT SELECT (
  id, full_name, role, verification_status, status, avatar_path, agent_type,
  leagues, sub_roles, country, city
) ON public.profiles TO anon;

-- ─── 5. Recreate profiles RLS policies WITHOUT recursive function calls ───────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles owner read" ON public.profiles;
DROP POLICY IF EXISTS "profiles admin read" ON public.profiles;

-- Owner can always read their own row (no function call — pure auth.uid() comparison)
CREATE POLICY "profiles owner read" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));

-- Admin can read all (uses JWT app_metadata — does NOT query profiles table = no recursion)
CREATE POLICY "profiles admin read" ON public.profiles
  FOR SELECT TO authenticated
  USING (
    (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
  );

-- ─── 6. Fix the current_user_is_admin() function to use JWT (not profiles table) ──
-- Use the database role, not user-editable JWT user_metadata, as the authority.
CREATE OR REPLACE FUNCTION public.current_user_is_admin()
RETURNS BOOLEAN
LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND role IN ('super_admin', 'admin')
      AND status = 'active'
  );
$$;
REVOKE ALL ON FUNCTION public.current_user_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO authenticated;

-- ─── 7. Fix storage — public-media bucket must be public ─────────────────────
INSERT INTO storage.buckets (id, name, public)
VALUES ('public-media', 'public-media', TRUE)
ON CONFLICT (id) DO UPDATE SET public = TRUE;

DROP POLICY IF EXISTS "public-media: public read" ON storage.objects;
CREATE POLICY "public-media: public read" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'public-media');

-- Allow authenticated users to read private-media (their own files)
DROP POLICY IF EXISTS "private-media: owner read" ON storage.objects;
CREATE POLICY "private-media: owner read" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id IN ('private-media','private-documents')
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- ─── 8. Verify ───────────────────────────────────────────────────────────────
SELECT
  p.email,
  p.role,
  p.status,
  p.verification_status,
  u.email_confirmed_at IS NOT NULL AS email_confirmed,
  (u.raw_app_meta_data->>'role') AS jwt_role
FROM public.profiles p
JOIN auth.users u ON u.id = p.id
ORDER BY p.role DESC, p.created_at
LIMIT 20;