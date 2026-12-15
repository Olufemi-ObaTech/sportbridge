-- =============================================================================
-- SportBridge — Sport Education + Player Roster Schema
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- ─── Courses table ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.courses (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title         TEXT NOT NULL,
  topic         TEXT,
  description   TEXT,
  benefits      TEXT,
  content       TEXT,                -- main text content
  cover_image   TEXT,                -- storage URL
  status        TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','draft')),
  language      TEXT DEFAULT 'en',
  media_urls    JSONB DEFAULT '[]',  -- [{type,url,title}]
  document_urls JSONB DEFAULT '[]',  -- [{url,title}]
  tags          TEXT[],
  source_type   TEXT DEFAULT 'manual' CHECK (source_type IN ('manual','meeting','training','group')),
  source_id     UUID,                -- group_id or meeting_id if from a session
  views_count   INT DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Course comments ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.course_comments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id   UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Player Roster (for agents/coaches/analysts to manage their players) ──────
CREATE TABLE IF NOT EXISTS public.player_rosters (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id      UUID REFERENCES public.profiles(id) ON DELETE CASCADE, -- agent/coach/analyst
  name          TEXT NOT NULL,       -- roster name e.g. "My Players 2026"
  description   TEXT,
  is_private    BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Roster members (players in the roster) ───────────────────────────────────
CREATE TABLE IF NOT EXISTS public.roster_members (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roster_id   UUID REFERENCES public.player_rosters(id) ON DELETE CASCADE,
  player_id   UUID REFERENCES public.players(id) ON DELETE CASCADE,
  notes       TEXT,
  added_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (roster_id, player_id)
);

-- ─── Roster media (videos/images/CVs uploaded for players in roster) ──────────
CREATE TABLE IF NOT EXISTS public.roster_media (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  roster_id   UUID REFERENCES public.player_rosters(id) ON DELETE CASCADE,
  player_id   UUID REFERENCES public.players(id) ON DELETE SET NULL,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  asset_type  TEXT DEFAULT 'video' CHECK (asset_type IN ('video','image','cv','document')),
  url         TEXT NOT NULL,
  title       TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Add missing columns if tables already exist ──────────────────────────────
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS cover_image TEXT;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS document_urls JSONB DEFAULT '[]';
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS source_type TEXT DEFAULT 'manual';
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS source_id UUID;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'en';

-- ─── RLS ──────────────────────────────────────────────────────────────────────
ALTER TABLE public.courses         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_rosters  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roster_members  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roster_media    ENABLE ROW LEVEL SECURITY;

-- Drop old policies
DROP POLICY IF EXISTS "courses: public read"      ON public.courses;
DROP POLICY IF EXISTS "courses: approved read"    ON public.courses;
DROP POLICY IF EXISTS "courses: insert non-player" ON public.courses;
DROP POLICY IF EXISTS "courses: edit own"         ON public.courses;
DROP POLICY IF EXISTS "courses: admin all"        ON public.courses;
DROP POLICY IF EXISTS "course_comments: read"     ON public.course_comments;
DROP POLICY IF EXISTS "course_comments: insert"   ON public.course_comments;
DROP POLICY IF EXISTS "rosters: own"              ON public.player_rosters;
DROP POLICY IF EXISTS "rosters: admin all"        ON public.player_rosters;
DROP POLICY IF EXISTS "roster_members: own"       ON public.roster_members;
DROP POLICY IF EXISTS "roster_media: own"         ON public.roster_media;

-- Courses: approved courses visible to all
CREATE POLICY "courses: approved read" ON public.courses
  FOR SELECT USING (status = 'approved');

-- Courses: creator can see their own drafts/pending
CREATE POLICY "courses: own read" ON public.courses
  FOR SELECT TO authenticated USING (created_by = auth.uid());

-- Courses: non-players can create
CREATE POLICY "courses: insert non-player" ON public.courses
  FOR INSERT TO authenticated
  WITH CHECK (
    created_by = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role NOT IN ('player')
    )
  );

-- Courses: creator can edit their own
CREATE POLICY "courses: edit own" ON public.courses
  FOR UPDATE TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Courses: creator can delete their own drafts
CREATE POLICY "courses: delete own" ON public.courses
  FOR DELETE TO authenticated
  USING (created_by = auth.uid() AND status IN ('draft','pending','rejected'));

-- Admin can do everything
CREATE POLICY "courses: admin all" ON public.courses FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));

-- Course comments: anyone authenticated can read and post
CREATE POLICY "course_comments: read" ON public.course_comments
  FOR SELECT USING (true);
CREATE POLICY "course_comments: insert" ON public.course_comments
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "course_comments: admin" ON public.course_comments FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));

-- Player rosters: owner manages, public see non-private
CREATE POLICY "rosters: public" ON public.player_rosters
  FOR SELECT USING (is_private = false);
CREATE POLICY "rosters: own" ON public.player_rosters
  FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "rosters: admin all" ON public.player_rosters FOR ALL TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));

-- Roster members: owner manages
CREATE POLICY "roster_members: own" ON public.roster_members
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.player_rosters WHERE id = roster_id AND owner_id = auth.uid()));

-- Roster media: owner manages
CREATE POLICY "roster_media: own" ON public.roster_media
  FOR ALL TO authenticated USING (uploaded_by = auth.uid()) WITH CHECK (uploaded_by = auth.uid());
CREATE POLICY "roster_media: public read" ON public.roster_media FOR SELECT USING (true);

SELECT 'Sport Education + Player Roster schema created successfully' AS status;
