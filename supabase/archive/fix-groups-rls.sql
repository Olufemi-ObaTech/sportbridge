-- =============================================================================
-- Fix "infinite recursion detected in policy for relation group_members"
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================
-- Root cause: the "group_members: read" policy queries group_members from
-- within a group_members SELECT policy → Postgres enters infinite recursion.
-- Fix: a SECURITY DEFINER function bypasses RLS when checking membership,
-- breaking the cycle. All group policies that check membership call this
-- function instead of querying group_members directly.
-- =============================================================================

-- ─── 1. Create a SECURITY DEFINER membership check function ──────────────────
-- SECURITY DEFINER means this runs as the function owner (bypassing RLS),
-- preventing the recursive policy evaluation.
CREATE OR REPLACE FUNCTION public.user_is_group_member(p_group_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_id = p_group_id
      AND user_id = p_user_id
      AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.user_is_group_admin(p_group_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_id = p_group_id
      AND user_id = p_user_id
      AND role IN ('admin', 'owner')
      AND status = 'active'
  );
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.user_is_group_member(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_is_group_admin(UUID, UUID) TO authenticated;

-- ─── 2. Recreate all group_members policies using the helper function ─────────
DROP POLICY IF EXISTS "group_members: read"      ON public.group_members;
DROP POLICY IF EXISTS "group_members: insert"    ON public.group_members;
DROP POLICY IF EXISTS "group_members: own"       ON public.group_members;
DROP POLICY IF EXISTS "group_members: admin all" ON public.group_members;

-- Users can read group_members if they themselves are an active member
-- (uses SECURITY DEFINER function — no recursion)
CREATE POLICY "group_members: read" ON public.group_members
  FOR SELECT TO authenticated
  USING (
    public.user_is_group_member(group_id, (SELECT auth.uid()))
    OR user_id = (SELECT auth.uid())
  );

-- Any authenticated user can join a group (insert their own row)
CREATE POLICY "group_members: insert" ON public.group_members
  FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

-- Users can update only their own membership row (e.g., leave group)
CREATE POLICY "group_members: own" ON public.group_members
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- Users can delete their own membership (leave group)
DROP POLICY IF EXISTS "group_members: delete own" ON public.group_members;
CREATE POLICY "group_members: delete own" ON public.group_members
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- Admin can manage all members (uses JWT — no recursion)
CREATE POLICY "group_members: admin all" ON public.group_members
  FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));

-- ─── 3. Recreate groups policies using the helper function ───────────────────
DROP POLICY IF EXISTS "groups: read public"  ON public.groups;
DROP POLICY IF EXISTS "groups: read member"  ON public.groups;
DROP POLICY IF EXISTS "groups: insert own"   ON public.groups;
DROP POLICY IF EXISTS "groups: update admin" ON public.groups;
DROP POLICY IF EXISTS "groups: admin all"    ON public.groups;

CREATE POLICY "groups: read public" ON public.groups
  FOR SELECT USING (is_private = FALSE);

CREATE POLICY "groups: read member" ON public.groups
  FOR SELECT TO authenticated
  USING (public.user_is_group_member(id, (SELECT auth.uid())));

CREATE POLICY "groups: insert own" ON public.groups
  FOR INSERT TO authenticated
  WITH CHECK (created_by = (SELECT auth.uid()));

CREATE POLICY "groups: update admin" ON public.groups
  FOR UPDATE TO authenticated
  USING (public.user_is_group_admin(id, (SELECT auth.uid())));

CREATE POLICY "groups: admin all" ON public.groups
  FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));

-- ─── 4. Recreate group_messages policies using the helper function ────────────
DROP POLICY IF EXISTS "group_messages: read"      ON public.group_messages;
DROP POLICY IF EXISTS "group_messages: insert"    ON public.group_messages;
DROP POLICY IF EXISTS "group_messages: admin all" ON public.group_messages;

CREATE POLICY "group_messages: read" ON public.group_messages
  FOR SELECT TO authenticated
  USING (public.user_is_group_member(group_id, (SELECT auth.uid())));

CREATE POLICY "group_messages: insert" ON public.group_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    sender_id = (SELECT auth.uid())
    AND public.user_is_group_member(group_id, (SELECT auth.uid()))
  );

CREATE POLICY "group_messages: admin all" ON public.group_messages
  FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));

-- ─── 5. Recreate group_meetings policies using the helper function ────────────
DROP POLICY IF EXISTS "group_meetings: read"      ON public.group_meetings;
DROP POLICY IF EXISTS "group_meetings: insert"    ON public.group_meetings;
DROP POLICY IF EXISTS "group_meetings: delete"    ON public.group_meetings;
DROP POLICY IF EXISTS "group_meetings: admin all" ON public.group_meetings;

CREATE POLICY "group_meetings: read" ON public.group_meetings
  FOR SELECT TO authenticated
  USING (public.user_is_group_member(group_id, (SELECT auth.uid())));

CREATE POLICY "group_meetings: insert" ON public.group_meetings
  FOR INSERT TO authenticated
  WITH CHECK (
    created_by = (SELECT auth.uid())
    AND public.user_is_group_member(group_id, (SELECT auth.uid()))
  );

CREATE POLICY "group_meetings: delete" ON public.group_meetings
  FOR DELETE TO authenticated
  USING (created_by = (SELECT auth.uid()));

CREATE POLICY "group_meetings: admin all" ON public.group_meetings
  FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));

-- ─── 6. Also update groups-schema.sql on disk with the fix ───────────────────
-- (The on-disk file still has the recursive policy — the RUNBOOK should
--  instruct running fix-groups-rls.sql AFTER groups-schema.sql)

-- ─── 7. Verify ───────────────────────────────────────────────────────────────
SELECT tablename, policyname, cmd, left(qual, 80) AS using_clause
FROM pg_policies
WHERE tablename IN ('groups','group_members','group_messages','group_meetings')
ORDER BY tablename, policyname;
