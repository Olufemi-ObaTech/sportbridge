-- =============================================================================
-- SportBridge — FIX-ADMIN-VERIFY.sql
-- Fixes admin verification workflow:
--   1. Admin can UPDATE verification_requests (approve/reject)
--   2. Admin can UPDATE profiles.verification_status
--   3. Admin can INSERT notifications for any user
--   4. Admin can INSERT/UPDATE conversations and messages
--   5. Netlify badge — final fix
--
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- ── 1. Create a security-definer function to check if current user is admin
-- This avoids infinite recursion in RLS policies
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND role = 'super_admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ── 2. verification_requests — allow admin to do everything ──────────────────
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "verif_req_own"                    ON public.verification_requests;
DROP POLICY IF EXISTS "verif_req_admin"                  ON public.verification_requests;
DROP POLICY IF EXISTS "verif_req_authenticated_read"     ON public.verification_requests;
DROP POLICY IF EXISTS "verif_req_all"                    ON public.verification_requests;

-- Users can submit their own and view their own
CREATE POLICY "verif_req_own" ON public.verification_requests
  FOR ALL USING (auth.uid() = user_id);

-- Admin can do everything (uses security definer function — no recursion)
CREATE POLICY "verif_req_admin" ON public.verification_requests
  FOR ALL USING (public.is_admin());

GRANT ALL ON public.verification_requests TO authenticated;

-- ── 3. profiles — admin can update ANY profile (for approve/reject) ──────────
DROP POLICY IF EXISTS "profiles_select"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_update"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete"  ON public.profiles;
DROP POLICY IF EXISTS "profiles_admin"   ON public.profiles;

-- SELECT: own row always, or active profiles
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR status = 'active');

-- INSERT: own row
CREATE POLICY "profiles_insert" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- UPDATE: own row OR admin can update any
CREATE POLICY "profiles_update" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- DELETE: own row OR admin
CREATE POLICY "profiles_delete" ON public.profiles
  FOR DELETE USING (auth.uid() = id OR public.is_admin());

-- ── 4. notifications — admin can insert for any user ─────────────────────────
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_own"   ON public.notifications;
DROP POLICY IF EXISTS "notifications_admin" ON public.notifications;

CREATE POLICY "notifications_own" ON public.notifications
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "notifications_insert_admin" ON public.notifications
  FOR INSERT WITH CHECK (public.is_admin());

GRANT ALL ON public.notifications TO authenticated;

-- ── 5. conversations + messages — admin can create for anyone ────────────────
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "conversations_own"   ON public.conversations;
DROP POLICY IF EXISTS "conversations_admin" ON public.conversations;

CREATE POLICY "conversations_own" ON public.conversations
  FOR ALL USING (auth.uid() = initiator_id OR auth.uid() = recipient_id);

CREATE POLICY "conversations_admin" ON public.conversations
  FOR ALL USING (public.is_admin());

GRANT ALL ON public.conversations TO authenticated;

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "messages_own"   ON public.messages;
DROP POLICY IF EXISTS "messages_admin" ON public.messages;

CREATE POLICY "messages_own" ON public.messages
  FOR ALL USING (
    auth.uid() = sender_id OR
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
        AND (c.initiator_id = auth.uid() OR c.recipient_id = auth.uid())
    )
  );

CREATE POLICY "messages_admin" ON public.messages
  FOR ALL USING (public.is_admin());

GRANT ALL ON public.messages TO authenticated;

-- ── 6. agent_profiles + clubs — admin can update verified_badge ──────────────
DROP POLICY IF EXISTS "agent_profiles_own"    ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_select" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_admin"  ON public.agent_profiles;

CREATE POLICY "agent_profiles_select" ON public.agent_profiles
  FOR SELECT USING (is_public = true OR auth.uid() = user_id OR public.is_admin());

CREATE POLICY "agent_profiles_own" ON public.agent_profiles
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "agent_profiles_admin" ON public.agent_profiles
  FOR ALL USING (public.is_admin());

GRANT SELECT ON public.agent_profiles TO anon;
GRANT ALL ON public.agent_profiles TO authenticated;

DROP POLICY IF EXISTS "clubs_select" ON public.clubs;
DROP POLICY IF EXISTS "clubs_own"    ON public.clubs;
DROP POLICY IF EXISTS "clubs_admin"  ON public.clubs;

CREATE POLICY "clubs_select" ON public.clubs
  FOR SELECT USING (status = 'active' OR auth.uid() = owner_id OR public.is_admin());

CREATE POLICY "clubs_own" ON public.clubs
  FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "clubs_admin" ON public.clubs
  FOR ALL USING (public.is_admin());

GRANT SELECT ON public.clubs TO anon;
GRANT ALL ON public.clubs TO authenticated;

-- ── 7. reports — admin can update ────────────────────────────────────────────
DROP POLICY IF EXISTS "reports_own"                  ON public.reports;
DROP POLICY IF EXISTS "reports_read_authenticated"   ON public.reports;
DROP POLICY IF EXISTS "reports_admin"                ON public.reports;

CREATE POLICY "reports_own" ON public.reports
  FOR ALL USING (auth.uid() = reporter_id);

CREATE POLICY "reports_admin" ON public.reports
  FOR ALL USING (public.is_admin());

CREATE POLICY "reports_read_authenticated" ON public.reports
  FOR SELECT USING (auth.role() = 'authenticated');

GRANT ALL ON public.reports TO authenticated;

-- ── 8. Confirm admin account ──────────────────────────────────────────────────
ALTER TABLE public.profiles DISABLE TRIGGER protect_profile_verification_fields;

UPDATE public.profiles
SET
  role                = 'super_admin',
  verification_status = 'verified',
  status              = 'active',
  updated_at          = now()
WHERE email = 'sportbridge.online@gmail.com';

-- Set all profiles with null status to active
UPDATE public.profiles
SET status = 'active', updated_at = now()
WHERE status IS NULL OR status = '';

ALTER TABLE public.profiles ENABLE TRIGGER protect_profile_verification_fields;

-- ── 9. Verify ─────────────────────────────────────────────────────────────────
SELECT
  'is_admin function' AS check_name,
  proname AS function_name
FROM pg_proc
WHERE proname = 'is_admin'
  AND pronamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public');

-- ── 10. Ensure current_user_is_admin() function exists (used by trigger) ──────
CREATE OR REPLACE FUNCTION public.current_user_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND role = 'super_admin'
  );
$$;

REVOKE ALL ON FUNCTION public.current_user_is_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.current_user_is_admin() TO authenticated;

-- Recreate the trigger using the correct function
DROP TRIGGER IF EXISTS protect_profile_verification_fields ON public.profiles;

CREATE OR REPLACE FUNCTION public.protect_verification_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF (
    new.verification_badge IS DISTINCT FROM old.verification_badge
    OR (
      new.verification_status IS DISTINCT FROM old.verification_status
      AND new.verification_status NOT IN ('pending', 'unverified')
    )
  ) AND NOT public.current_user_is_admin() THEN
    RAISE EXCEPTION 'Only an administrator can award or revoke verification badges.';
  END IF;
  RETURN new;
END;
$$;

CREATE TRIGGER protect_profile_verification_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_verification_fields();

-- Final verification
SELECT
  p.email,
  p.role,
  p.status,
  p.verification_status,
  public.current_user_is_admin() AS is_admin_now
FROM public.profiles p
WHERE p.email = 'sportbridge.online@gmail.com';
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
  
