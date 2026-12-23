-- SportBridge Groups Schema v2
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new

CREATE TABLE IF NOT EXISTS public.groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  is_private BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  member_count INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  status TEXT DEFAULT 'active',
  invited_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (group_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.group_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.group_meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  link TEXT NOT NULL,
  meeting_type TEXT DEFAULT 'external',
  scheduled_at TIMESTAMPTZ,
  duration_minutes INT DEFAULT 60,
  notes TEXT,
  status TEXT DEFAULT 'scheduled',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.group_meetings ADD COLUMN IF NOT EXISTS meeting_type TEXT DEFAULT 'external';
ALTER TABLE public.group_meetings ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE public.groups ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_meetings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "groups: read public" ON public.groups;
DROP POLICY IF EXISTS "groups: read member" ON public.groups;
DROP POLICY IF EXISTS "groups: insert own" ON public.groups;
DROP POLICY IF EXISTS "groups: update admin" ON public.groups;
DROP POLICY IF EXISTS "groups: admin all" ON public.groups;
DROP POLICY IF EXISTS "group_members: read" ON public.group_members;
DROP POLICY IF EXISTS "group_members: insert" ON public.group_members;
DROP POLICY IF EXISTS "group_members: own" ON public.group_members;
DROP POLICY IF EXISTS "group_members: admin all" ON public.group_members;
DROP POLICY IF EXISTS "group_messages: read" ON public.group_messages;
DROP POLICY IF EXISTS "group_messages: insert" ON public.group_messages;
DROP POLICY IF EXISTS "group_messages: admin all" ON public.group_messages;
DROP POLICY IF EXISTS "group_meetings: read" ON public.group_meetings;
DROP POLICY IF EXISTS "group_meetings: insert" ON public.group_meetings;
DROP POLICY IF EXISTS "group_meetings: admin all" ON public.group_meetings;
DROP POLICY IF EXISTS "group_meetings: delete" ON public.group_meetings;

CREATE POLICY "groups: admin all" ON public.groups FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));
CREATE POLICY "group_members: admin all" ON public.group_members FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));
CREATE POLICY "group_messages: admin all" ON public.group_messages FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));
CREATE POLICY "group_meetings: admin all" ON public.group_meetings FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));

CREATE POLICY "groups: read public" ON public.groups FOR SELECT USING (is_private = false);
CREATE POLICY "groups: read member" ON public.groups FOR SELECT TO authenticated
  USING (public.user_is_group_member(id, (SELECT auth.uid())));
CREATE POLICY "groups: insert own" ON public.groups FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());
CREATE POLICY "groups: update admin" ON public.groups FOR UPDATE TO authenticated
  USING (public.user_is_group_admin(id, (SELECT auth.uid())));

CREATE POLICY "group_members: read" ON public.group_members FOR SELECT TO authenticated
  USING (
    -- Uses user_is_group_member() SECURITY DEFINER function to avoid
    -- recursive RLS evaluation (querying group_members from within a
    -- group_members policy causes infinite recursion in Postgres).
    public.user_is_group_member(group_id, (SELECT auth.uid()))
    OR user_id = (SELECT auth.uid())
  );
CREATE POLICY "group_members: insert" ON public.group_members FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "group_members: own" ON public.group_members FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "group_messages: read" ON public.group_messages FOR SELECT TO authenticated
  USING (public.user_is_group_member(group_id, (SELECT auth.uid())));
CREATE POLICY "group_messages: insert" ON public.group_messages FOR INSERT TO authenticated
  WITH CHECK (sender_id = (SELECT auth.uid()) AND public.user_is_group_member(group_id, (SELECT auth.uid())));

CREATE POLICY "group_meetings: read" ON public.group_meetings FOR SELECT TO authenticated
  USING (public.user_is_group_member(group_id, (SELECT auth.uid())));
CREATE POLICY "group_meetings: insert" ON public.group_meetings FOR INSERT TO authenticated
  WITH CHECK (created_by = (SELECT auth.uid()) AND public.user_is_group_member(group_id, (SELECT auth.uid())));
CREATE POLICY "group_meetings: delete" ON public.group_meetings FOR DELETE TO authenticated
  USING (created_by = auth.uid());

DROP POLICY IF EXISTS "conversations: own rows" ON public.conversations;
CREATE POLICY "conversations: own rows" ON public.conversations FOR ALL TO authenticated
  USING (initiator_id = auth.uid() OR recipient_id = auth.uid())
  WITH CHECK (initiator_id = auth.uid());

DROP POLICY IF EXISTS "messages: own rows" ON public.messages;
CREATE POLICY "messages: own rows" ON public.messages FOR ALL TO authenticated
  USING (sender_id = auth.uid() OR EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = conversation_id AND (c.initiator_id = auth.uid() OR c.recipient_id = auth.uid())))
  WITH CHECK (sender_id = auth.uid());

SELECT 'Groups schema v2 updated successfully' AS status;
