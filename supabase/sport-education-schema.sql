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
  lesson_data   JSONB NOT NULL DEFAULT '[]'::jsonb,
  author_display_name TEXT,
  author_bio    TEXT,
  author_qualifications TEXT,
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
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS lesson_data JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS author_display_name TEXT;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS author_bio TEXT;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS author_qualifications TEXT;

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
DROP POLICY IF EXISTS "courses: insert authenticated" ON public.courses;
DROP POLICY IF EXISTS "courses: edit own"         ON public.courses;
DROP POLICY IF EXISTS "courses: own read"         ON public.courses;
DROP POLICY IF EXISTS "courses: delete own"       ON public.courses;
DROP POLICY IF EXISTS "courses: admin all"        ON public.courses;
DROP POLICY IF EXISTS "course_comments: read"     ON public.course_comments;
DROP POLICY IF EXISTS "course_comments: insert"   ON public.course_comments;
DROP POLICY IF EXISTS "course_comments: admin"    ON public.course_comments;
DROP POLICY IF EXISTS "rosters: public"           ON public.player_rosters;
DROP POLICY IF EXISTS "rosters: own"              ON public.player_rosters;
DROP POLICY IF EXISTS "rosters: admin all"        ON public.player_rosters;
DROP POLICY IF EXISTS "roster_members: own"       ON public.roster_members;
DROP POLICY IF EXISTS "roster_media: own"         ON public.roster_media;
DROP POLICY IF EXISTS "roster_media: public read"  ON public.roster_media;

-- Courses: approved courses visible to all
CREATE POLICY "courses: approved read" ON public.courses
  FOR SELECT USING (status = 'approved');

-- Courses: creator can see their own drafts/pending
CREATE POLICY "courses: own read" ON public.courses
  FOR SELECT TO authenticated USING (created_by = auth.uid());

-- Any signed-in role can submit courses; submissions remain pending review.
CREATE POLICY "courses: insert authenticated" ON public.courses
  FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid());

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

-- ─── Admin-managed official curriculum ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.sport_education_curriculum (
  id         TEXT PRIMARY KEY CHECK (id = 'official'),
  courses    JSONB NOT NULL CHECK (jsonb_typeof(courses) = 'array'),
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.sport_education_curriculum ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sport education curriculum: public read" ON public.sport_education_curriculum;
DROP POLICY IF EXISTS "sport education curriculum: admin insert" ON public.sport_education_curriculum;
DROP POLICY IF EXISTS "sport education curriculum: admin update" ON public.sport_education_curriculum;

CREATE POLICY "sport education curriculum: public read"
  ON public.sport_education_curriculum FOR SELECT
  USING (true);

CREATE POLICY "sport education curriculum: admin insert"
  ON public.sport_education_curriculum FOR INSERT TO authenticated
  WITH CHECK (
    (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
    AND updated_by = (select auth.uid())
  );

CREATE POLICY "sport education curriculum: admin update"
  ON public.sport_education_curriculum FOR UPDATE TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'))
  WITH CHECK (
    (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
    AND updated_by = (select auth.uid())
  );

GRANT SELECT ON public.sport_education_curriculum TO anon, authenticated;
GRANT INSERT, UPDATE ON public.sport_education_curriculum TO authenticated;

-- ─── Lesson tracking, private question banks, exams and certificates ─────────
CREATE TABLE IF NOT EXISTS public.sport_education_assessments (
  course_key TEXT PRIMARY KEY,
  questions JSONB NOT NULL CHECK (jsonb_typeof(questions) = 'array' AND jsonb_array_length(questions) >= 10),
  lesson_quizzes JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(lesson_quizzes) = 'object'),
  question_count INTEGER NOT NULL DEFAULT 10 CHECK (question_count = 10),
  pass_percent INTEGER NOT NULL DEFAULT 70 CHECK (pass_percent BETWEEN 1 AND 100),
  time_limit_minutes INTEGER NOT NULL DEFAULT 20 CHECK (time_limit_minutes BETWEEN 1 AND 180),
  max_attempts_per_day INTEGER NOT NULL DEFAULT 3 CHECK (max_attempts_per_day BETWEEN 1 AND 20),
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.sport_education_assessments
  ADD COLUMN IF NOT EXISTS lesson_quizzes JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS public.sport_education_lesson_progress (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_key TEXT NOT NULL,
  lesson_number INTEGER NOT NULL CHECK (lesson_number > 0),
  lesson_title TEXT NOT NULL,
  user_full_name TEXT,
  user_role TEXT,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, course_key, lesson_number)
);

CREATE TABLE IF NOT EXISTS public.sport_education_exam_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_key TEXT NOT NULL,
  assessment_type TEXT NOT NULL DEFAULT 'final' CHECK (assessment_type IN ('lesson','final')),
  lesson_number INTEGER,
  course_title TEXT NOT NULL,
  questions_snapshot JSONB NOT NULL CHECK (jsonb_typeof(questions_snapshot) = 'array'),
  pass_percent INTEGER NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '20 minutes'),
  submitted_at TIMESTAMPTZ
);
ALTER TABLE public.sport_education_exam_sessions
  ADD COLUMN IF NOT EXISTS assessment_type TEXT NOT NULL DEFAULT 'final',
  ADD COLUMN IF NOT EXISTS lesson_number INTEGER;
ALTER TABLE public.sport_education_exam_sessions ALTER COLUMN expires_at DROP NOT NULL;
ALTER TABLE public.sport_education_exam_sessions
  DROP CONSTRAINT IF EXISTS sport_education_exam_sessions_assessment_type_check,
  DROP CONSTRAINT IF EXISTS sport_education_exam_sessions_assessment_lesson_check;
ALTER TABLE public.sport_education_exam_sessions
  ADD CONSTRAINT sport_education_exam_sessions_assessment_type_check
    CHECK (assessment_type IN ('lesson','final')),
  ADD CONSTRAINT sport_education_exam_sessions_assessment_lesson_check
    CHECK ((assessment_type = 'final' AND lesson_number IS NULL)
       OR (assessment_type = 'lesson' AND lesson_number > 0));

CREATE TABLE IF NOT EXISTS public.sport_education_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL UNIQUE REFERENCES public.sport_education_exam_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_full_name TEXT NOT NULL,
  user_role TEXT NOT NULL,
  course_key TEXT NOT NULL,
  assessment_type TEXT NOT NULL DEFAULT 'final' CHECK (assessment_type IN ('lesson','final')),
  lesson_number INTEGER,
  course_title TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0),
  question_count INTEGER NOT NULL CHECK (question_count IN (5,10)),
  pass_percent INTEGER NOT NULL,
  passed BOOLEAN NOT NULL,
  submitted_answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.sport_education_attempts
  ADD COLUMN IF NOT EXISTS assessment_type TEXT NOT NULL DEFAULT 'final',
  ADD COLUMN IF NOT EXISTS lesson_number INTEGER;
ALTER TABLE public.sport_education_attempts
  DROP CONSTRAINT IF EXISTS sport_education_attempts_question_count_check,
  DROP CONSTRAINT IF EXISTS sport_education_attempts_assessment_type_check,
  DROP CONSTRAINT IF EXISTS sport_education_attempts_assessment_lesson_check;
ALTER TABLE public.sport_education_attempts
  ADD CONSTRAINT sport_education_attempts_question_count_check CHECK (question_count IN (5,10)),
  ADD CONSTRAINT sport_education_attempts_assessment_type_check CHECK (assessment_type IN ('lesson','final')),
  ADD CONSTRAINT sport_education_attempts_assessment_lesson_check
    CHECK ((assessment_type = 'final' AND lesson_number IS NULL)
       OR (assessment_type = 'lesson' AND lesson_number > 0));

CREATE TABLE IF NOT EXISTS public.sport_education_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_full_name TEXT NOT NULL,
  user_role TEXT NOT NULL,
  course_key TEXT NOT NULL,
  course_title TEXT NOT NULL,
  attempt_id UUID NOT NULL UNIQUE REFERENCES public.sport_education_attempts(id),
  serial_number TEXT NOT NULL UNIQUE,
  verification_id UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, course_key)
);

CREATE INDEX IF NOT EXISTS sport_education_progress_course_idx
  ON public.sport_education_lesson_progress (course_key, user_id);
CREATE INDEX IF NOT EXISTS sport_education_attempts_completed_idx
  ON public.sport_education_attempts (completed_at DESC);
CREATE INDEX IF NOT EXISTS sport_education_certificates_issued_idx
  ON public.sport_education_certificates (issued_at DESC);

ALTER TABLE public.sport_education_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sport_education_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sport_education_exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sport_education_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sport_education_certificates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "education assessment bank: owner or admin read" ON public.sport_education_assessments;
DROP POLICY IF EXISTS "education assessment bank: owner or admin insert" ON public.sport_education_assessments;
DROP POLICY IF EXISTS "education assessment bank: owner or admin update" ON public.sport_education_assessments;
DROP POLICY IF EXISTS "education progress: owner or admin read" ON public.sport_education_lesson_progress;
DROP POLICY IF EXISTS "education attempts: owner or admin read" ON public.sport_education_attempts;
DROP POLICY IF EXISTS "education certificates: owner or admin read" ON public.sport_education_certificates;

CREATE POLICY "education assessment bank: owner or admin read"
  ON public.sport_education_assessments FOR SELECT TO authenticated
  USING (
    (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
    OR (
      course_key LIKE 'community:%'
      AND EXISTS (
        SELECT 1 FROM public.courses AS c
        WHERE c.id::text = substring(course_key FROM 11)
          AND c.created_by = (select auth.uid())
      )
    )
  );

CREATE POLICY "education assessment bank: owner or admin insert"
  ON public.sport_education_assessments FOR INSERT TO authenticated
  WITH CHECK (
    updated_by = (select auth.uid())
    AND (
      (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
      OR (
        course_key LIKE 'community:%'
        AND EXISTS (
          SELECT 1 FROM public.courses AS c
          WHERE c.id::text = substring(course_key FROM 11)
            AND c.created_by = (select auth.uid())
        )
      )
    )
  );

CREATE POLICY "education assessment bank: owner or admin update"
  ON public.sport_education_assessments FOR UPDATE TO authenticated
  USING (
    (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
    OR (
      course_key LIKE 'community:%'
      AND EXISTS (
        SELECT 1 FROM public.courses AS c
        WHERE c.id::text = substring(course_key FROM 11)
          AND c.created_by = (select auth.uid())
      )
    )
  )
  WITH CHECK (
    updated_by = (select auth.uid())
    AND (
      (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
      OR (
        course_key LIKE 'community:%'
        AND EXISTS (
          SELECT 1 FROM public.courses AS c
          WHERE c.id::text = substring(course_key FROM 11)
            AND c.created_by = (select auth.uid())
        )
      )
    )
  );

CREATE POLICY "education progress: owner or admin read"
  ON public.sport_education_lesson_progress FOR SELECT TO authenticated
  USING (
    user_id = (select auth.uid())
    OR (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
  );

CREATE POLICY "education attempts: owner or admin read"
  ON public.sport_education_attempts FOR SELECT TO authenticated
  USING (
    user_id = (select auth.uid())
    OR (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
  );

CREATE POLICY "education certificates: owner or admin read"
  ON public.sport_education_certificates FOR SELECT TO authenticated
  USING (
    user_id = (select auth.uid())
    OR (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin')
  );

GRANT SELECT, INSERT, UPDATE ON public.sport_education_assessments TO authenticated;
GRANT SELECT ON public.sport_education_lesson_progress TO authenticated;
GRANT SELECT ON public.sport_education_attempts TO authenticated;
GRANT SELECT ON public.sport_education_certificates TO authenticated;
REVOKE ALL ON public.sport_education_exam_sessions FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_sport_education_course(
  p_course JSONB,
  p_questions JSONB,
  p_lesson_quizzes JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := (select auth.uid());
  v_full_name TEXT;
  v_course public.courses%ROWTYPE;
  v_status TEXT;
  v_lesson_count INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Sign in before creating a course.';
  END IF;
  SELECT COALESCE(
    (SELECT NULLIF(pg_catalog.btrim(p.full_name), '')
     FROM public.profiles AS p WHERE p.id = v_user_id),
    NULLIF(pg_catalog.btrim(auth.jwt()->'user_metadata'->>'full_name'), ''),
    NULLIF(pg_catalog.btrim(auth.jwt()->'user_metadata'->>'name'), '')
  ) INTO v_full_name;
  IF NULLIF(pg_catalog.btrim(v_full_name), '') IS NULL THEN
    RAISE EXCEPTION 'Add your full name to your SportBridge profile before creating a course.';
  END IF;
  IF jsonb_typeof(p_course) <> 'object'
     OR NULLIF(pg_catalog.btrim(p_course->>'title'), '') IS NULL
     OR NULLIF(pg_catalog.btrim(p_course->>'topic'), '') IS NULL
     OR NULLIF(pg_catalog.btrim(p_course->>'description'), '') IS NULL
     OR jsonb_typeof(p_course->'lesson_data') <> 'array' THEN
    RAISE EXCEPTION 'Course title, topic, description and structured lessons are required.';
  END IF;

  v_lesson_count := pg_catalog.jsonb_array_length(p_course->'lesson_data');
  IF v_lesson_count < 4 THEN
    RAISE EXCEPTION 'Add at least four complete lessons to create a course.';
  END IF;
  IF EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_array_elements(p_course->'lesson_data') AS lesson(value)
    WHERE NULLIF(pg_catalog.btrim(lesson.value->>'title'), '') IS NULL
       OR NULLIF(pg_catalog.btrim(lesson.value->>'note'), '') IS NULL
       OR COALESCE((lesson.value->>'n')::INTEGER, 0) < 1
       OR COALESCE((lesson.value->>'time')::INTEGER, 0) < 1
  ) OR (
    SELECT count(DISTINCT (lesson.value->>'n')::INTEGER)
    FROM pg_catalog.jsonb_array_elements(p_course->'lesson_data') AS lesson(value)
  ) <> v_lesson_count THEN
    RAISE EXCEPTION 'Every lesson needs unique numbering, a title, content and a positive duration.';
  END IF;

  IF jsonb_typeof(p_questions) <> 'array'
     OR pg_catalog.jsonb_array_length(p_questions) <> 10
     OR jsonb_typeof(p_lesson_quizzes) <> 'object'
     OR (SELECT count(*) FROM pg_catalog.jsonb_object_keys(p_lesson_quizzes)) <> v_lesson_count
     OR EXISTS (
       SELECT 1
       FROM pg_catalog.jsonb_array_elements(p_course->'lesson_data') AS lesson(value)
       WHERE pg_catalog.jsonb_array_length(p_lesson_quizzes->(lesson.value->>'n')) <> 5
     ) THEN
    RAISE EXCEPTION 'Generate ten final-exam questions and five quiz questions for each lesson.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_catalog.jsonb_array_elements(p_questions) AS question(value)
    WHERE NULLIF(pg_catalog.btrim(question.value->>'prompt'), '') IS NULL
       OR jsonb_typeof(question.value->'options') <> 'array'
       OR pg_catalog.jsonb_array_length(question.value->'options') <> 4
       OR COALESCE((question.value->>'answer_index')::INTEGER, -1) NOT BETWEEN 0 AND 3
  ) OR EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_each(p_lesson_quizzes) AS lesson_quiz(lesson_number, questions)
    CROSS JOIN LATERAL pg_catalog.jsonb_array_elements(lesson_quiz.questions) AS question(value)
    WHERE NULLIF(pg_catalog.btrim(question.value->>'prompt'), '') IS NULL
       OR jsonb_typeof(question.value->'options') <> 'array'
       OR pg_catalog.jsonb_array_length(question.value->'options') <> 4
       OR COALESCE((question.value->>'answer_index')::INTEGER, -1) NOT BETWEEN 0 AND 3
  ) THEN
    RAISE EXCEPTION 'Every assessment question needs a prompt, four options and one correct answer.';
  END IF;

  v_status := CASE
    WHEN (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin') THEN 'approved'
    ELSE 'pending'
  END;

  INSERT INTO public.courses (
    created_by, title, topic, description, benefits, content, cover_image, language, tags,
    status, lesson_data, author_display_name, author_bio, author_qualifications
  ) VALUES (
    v_user_id, pg_catalog.btrim(p_course->>'title'), pg_catalog.btrim(p_course->>'topic'),
    pg_catalog.btrim(p_course->>'description'), NULLIF(pg_catalog.btrim(p_course->>'benefits'), ''),
    NULLIF(pg_catalog.btrim(p_course->>'content'), ''),
    NULLIF(pg_catalog.btrim(p_course->>'cover_image'), ''),
    COALESCE(NULLIF(p_course->>'language', ''), 'en'),
    CASE WHEN jsonb_typeof(p_course->'tags') = 'array'
      THEN ARRAY(SELECT jsonb_array_elements_text(p_course->'tags'))
      ELSE '{}'::TEXT[] END,
    v_status, p_course->'lesson_data', v_full_name,
    NULLIF(pg_catalog.btrim(p_course->>'author_bio'), ''),
    NULLIF(pg_catalog.btrim(p_course->>'author_qualifications'), '')
  )
  RETURNING * INTO v_course;

  INSERT INTO public.sport_education_assessments
    (course_key, questions, lesson_quizzes, updated_by)
  VALUES (
    'community:' || v_course.id::TEXT,
    p_questions,
    p_lesson_quizzes,
    v_user_id
  );

  RETURN pg_catalog.to_jsonb(v_course);
END;
$$;

CREATE OR REPLACE FUNCTION public.update_sport_education_course(
  p_course_id UUID,
  p_course JSONB,
  p_questions JSONB,
  p_lesson_quizzes JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := (select auth.uid());
  v_role TEXT;
  v_course public.courses%ROWTYPE;
  v_lesson_count INTEGER;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Sign in before updating a course.';
  END IF;
  SELECT profile.role INTO v_role
  FROM public.profiles AS profile WHERE profile.id = v_user_id;
  IF v_role IS NULL OR v_role NOT IN ('admin', 'super_admin') THEN
    RAISE EXCEPTION 'Only administrators can update community courses.';
  END IF;
  IF jsonb_typeof(p_course) <> 'object'
     OR NULLIF(pg_catalog.btrim(p_course->>'title'), '') IS NULL
     OR NULLIF(pg_catalog.btrim(p_course->>'topic'), '') IS NULL
     OR NULLIF(pg_catalog.btrim(p_course->>'description'), '') IS NULL
     OR jsonb_typeof(p_course->'lesson_data') IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Course title, topic, description and structured lessons are required.';
  END IF;

  v_lesson_count := pg_catalog.jsonb_array_length(p_course->'lesson_data');
  IF v_lesson_count < 4 OR EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_array_elements(p_course->'lesson_data') AS lesson(value)
    WHERE NULLIF(pg_catalog.btrim(lesson.value->>'title'), '') IS NULL
       OR NULLIF(pg_catalog.btrim(lesson.value->>'note'), '') IS NULL
       OR COALESCE((lesson.value->>'n')::INTEGER, 0) < 1
       OR COALESCE((lesson.value->>'time')::INTEGER, 0) < 1
  ) OR (
    SELECT count(DISTINCT (lesson.value->>'n')::INTEGER)
    FROM pg_catalog.jsonb_array_elements(p_course->'lesson_data') AS lesson(value)
  ) <> v_lesson_count THEN
    RAISE EXCEPTION 'Every course needs at least four lessons with unique numbering, a title, content and positive duration.';
  END IF;
  IF jsonb_typeof(p_questions) <> 'array'
     OR pg_catalog.jsonb_array_length(p_questions) <> 10
     OR jsonb_typeof(p_lesson_quizzes) IS DISTINCT FROM 'object'
     OR (SELECT count(*) FROM pg_catalog.jsonb_object_keys(p_lesson_quizzes)) <> v_lesson_count
     OR EXISTS (
       SELECT 1
       FROM pg_catalog.jsonb_array_elements(p_course->'lesson_data') AS lesson(value)
       WHERE jsonb_typeof(p_lesson_quizzes->(lesson.value->>'n')) IS DISTINCT FROM 'array'
          OR pg_catalog.jsonb_array_length(p_lesson_quizzes->(lesson.value->>'n')) <> 5
     ) THEN
    RAISE EXCEPTION 'Provide ten final-exam questions and five quiz questions for each lesson.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_catalog.jsonb_array_elements(p_questions) AS question(value)
    WHERE NULLIF(pg_catalog.btrim(question.value->>'prompt'), '') IS NULL
       OR jsonb_typeof(question.value->'options') <> 'array'
       OR pg_catalog.jsonb_array_length(question.value->'options') <> 4
       OR COALESCE((question.value->>'answer_index')::INTEGER, -1) NOT BETWEEN 0 AND 3
  ) OR EXISTS (
    SELECT 1
    FROM pg_catalog.jsonb_each(p_lesson_quizzes) AS lesson_quiz(lesson_number, questions)
    CROSS JOIN LATERAL pg_catalog.jsonb_array_elements(lesson_quiz.questions) AS question(value)
    WHERE NULLIF(pg_catalog.btrim(question.value->>'prompt'), '') IS NULL
       OR jsonb_typeof(question.value->'options') <> 'array'
       OR pg_catalog.jsonb_array_length(question.value->'options') <> 4
       OR COALESCE((question.value->>'answer_index')::INTEGER, -1) NOT BETWEEN 0 AND 3
  ) THEN
    RAISE EXCEPTION 'Every assessment question needs a prompt, four options and one correct answer.';
  END IF;

  UPDATE public.courses
  SET title = pg_catalog.btrim(p_course->>'title'),
      topic = pg_catalog.btrim(p_course->>'topic'),
      description = pg_catalog.btrim(p_course->>'description'),
      benefits = NULLIF(pg_catalog.btrim(p_course->>'benefits'), ''),
      content = NULLIF(pg_catalog.btrim(p_course->>'content'), ''),
      cover_image = NULLIF(pg_catalog.btrim(p_course->>'cover_image'), ''),
      language = COALESCE(NULLIF(p_course->>'language', ''), 'en'),
      tags = CASE WHEN jsonb_typeof(p_course->'tags') = 'array'
        THEN ARRAY(SELECT jsonb_array_elements_text(p_course->'tags'))
        ELSE '{}'::TEXT[] END,
      lesson_data = p_course->'lesson_data',
      author_bio = NULLIF(pg_catalog.btrim(p_course->>'author_bio'), ''),
      author_qualifications = NULLIF(pg_catalog.btrim(p_course->>'author_qualifications'), ''),
      updated_at = NOW()
  WHERE id = p_course_id
  RETURNING * INTO v_course;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Course not found.';
  END IF;

  INSERT INTO public.sport_education_assessments
    (course_key, questions, lesson_quizzes, updated_by)
  VALUES ('community:' || v_course.id::TEXT, p_questions, p_lesson_quizzes, v_user_id)
  ON CONFLICT (course_key) DO UPDATE
  SET questions = EXCLUDED.questions,
      lesson_quizzes = EXCLUDED.lesson_quizzes,
      updated_by = EXCLUDED.updated_by,
      updated_at = NOW();

  RETURN pg_catalog.to_jsonb(v_course);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_sport_education_course_assessments(p_course_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := (select auth.uid());
  v_role TEXT;
  v_assessments JSONB;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Sign in before managing course assessments.';
  END IF;
  SELECT profile.role INTO v_role
  FROM public.profiles AS profile WHERE profile.id = v_user_id;
  IF v_role IS NULL OR v_role NOT IN ('admin', 'super_admin') THEN
    RAISE EXCEPTION 'Only administrators can manage community course assessments.';
  END IF;

  SELECT pg_catalog.jsonb_build_object(
    'questions', assessment.questions,
    'lesson_quizzes', assessment.lesson_quizzes
  ) INTO v_assessments
  FROM public.sport_education_assessments AS assessment
  WHERE assessment.course_key = 'community:' || p_course_id::TEXT;

  RETURN v_assessments;
END;
$$;

CREATE OR REPLACE FUNCTION public.mark_sport_education_lesson_read(
  p_course_key TEXT,
  p_lesson_number INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := (select auth.uid());
  v_full_name TEXT;
  v_role TEXT;
  v_course_title TEXT;
  v_lesson_title TEXT;
  v_completed_at TIMESTAMPTZ;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Sign in to record lesson progress.';
  END IF;
  IF p_lesson_number IS NULL OR p_lesson_number < 1 THEN
    RAISE EXCEPTION 'Lesson number is invalid.';
  END IF;

  SELECT p.role INTO v_role
  FROM public.profiles AS p WHERE p.id = v_user_id;
  SELECT COALESCE(
    (SELECT NULLIF(pg_catalog.btrim(p.full_name), '')
     FROM public.profiles AS p WHERE p.id = v_user_id),
    NULLIF(pg_catalog.btrim(auth.jwt()->'user_metadata'->>'full_name'), ''),
    NULLIF(pg_catalog.btrim(auth.jwt()->'user_metadata'->>'name'), '')
  ) INTO v_full_name;

  IF p_course_key LIKE 'official:%' THEN
    SELECT course.value->>'title', lesson.value->>'title'
      INTO v_course_title, v_lesson_title
    FROM public.sport_education_curriculum AS catalog
    CROSS JOIN LATERAL pg_catalog.jsonb_array_elements(catalog.courses) AS course(value)
    CROSS JOIN LATERAL pg_catalog.jsonb_array_elements(course.value->'lessons_data') AS lesson(value)
    WHERE catalog.id = 'official'
      AND course.value->>'id' = substring(p_course_key FROM 10)
      AND (lesson.value->>'n')::INTEGER = p_lesson_number;
  ELSIF p_course_key LIKE 'community:%' THEN
    SELECT c.title, lesson.value->>'title'
      INTO v_course_title, v_lesson_title
    FROM public.courses AS c
    CROSS JOIN LATERAL pg_catalog.jsonb_array_elements(c.lesson_data) AS lesson(value)
    WHERE c.id::text = substring(p_course_key FROM 11)
      AND c.status = 'approved'
      AND (lesson.value->>'n')::INTEGER = p_lesson_number;
  ELSE
    RAISE EXCEPTION 'Course key is invalid.';
  END IF;

  IF v_lesson_title IS NULL THEN
    RAISE EXCEPTION 'Lesson was not found or is not available.';
  END IF;

  INSERT INTO public.sport_education_lesson_progress
    (user_id, course_key, lesson_number, lesson_title, user_full_name, user_role)
  VALUES (v_user_id, p_course_key, p_lesson_number, v_lesson_title, v_full_name, v_role)
  ON CONFLICT (user_id, course_key, lesson_number) DO NOTHING;

  SELECT progress.completed_at INTO v_completed_at
  FROM public.sport_education_lesson_progress AS progress
  WHERE progress.user_id = v_user_id
    AND progress.course_key = p_course_key
    AND progress.lesson_number = p_lesson_number;

  RETURN pg_catalog.jsonb_build_object(
    'course_title', v_course_title,
    'lesson_number', p_lesson_number,
    'lesson_title', v_lesson_title,
    'completed_at', v_completed_at
  );
END;
$$;

DROP FUNCTION IF EXISTS public.start_sport_education_assessment(TEXT);
CREATE OR REPLACE FUNCTION public.start_sport_education_assessment(
  p_course_key TEXT,
  p_assessment_type TEXT DEFAULT 'final',
  p_lesson_number INTEGER DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := (select auth.uid());
  v_full_name TEXT;
  v_course_title TEXT;
  v_course_language TEXT := 'en';
  v_course_lessons JSONB;
  v_lesson_count INTEGER;
  v_bank JSONB;
  v_lesson_quizzes JSONB;
  v_question_set JSONB;
  v_question_count INTEGER;
  v_pass_percent INTEGER;
  v_time_limit INTEGER;
  v_daily_limit INTEGER;
  v_today_attempts INTEGER;
  v_snapshot JSONB;
  v_public_questions JSONB;
  v_session_id UUID;
  v_expires_at TIMESTAMPTZ;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Sign in to take the course assessment.';
  END IF;
  IF p_assessment_type IS NULL OR p_assessment_type NOT IN ('lesson','final') THEN
    RAISE EXCEPTION 'Assessment type is invalid.';
  END IF;
  IF (p_assessment_type = 'lesson' AND COALESCE(p_lesson_number, 0) < 1)
     OR (p_assessment_type = 'final' AND p_lesson_number IS NOT NULL) THEN
    RAISE EXCEPTION 'Lesson assessment selection is invalid.';
  END IF;

  SELECT COALESCE(
    (SELECT NULLIF(pg_catalog.btrim(p.full_name), '')
     FROM public.profiles AS p WHERE p.id = v_user_id),
    NULLIF(pg_catalog.btrim(auth.jwt()->'user_metadata'->>'full_name'), ''),
    NULLIF(pg_catalog.btrim(auth.jwt()->'user_metadata'->>'name'), '')
  ) INTO v_full_name;
  IF NULLIF(pg_catalog.btrim(v_full_name), '') IS NULL THEN
    RAISE EXCEPTION 'Add your full name to your SportBridge profile before taking the test.';
  END IF;

  IF p_course_key LIKE 'official:%' THEN
    SELECT course.value->>'title', pg_catalog.jsonb_array_length(course.value->'lessons_data'),
           course.value->'lessons_data'
      INTO v_course_title, v_lesson_count, v_course_lessons
    FROM public.sport_education_curriculum AS catalog
    CROSS JOIN LATERAL pg_catalog.jsonb_array_elements(catalog.courses) AS course(value)
    WHERE catalog.id = 'official'
      AND course.value->>'id' = substring(p_course_key FROM 10);
  ELSIF p_course_key LIKE 'community:%' THEN
    SELECT c.title, pg_catalog.jsonb_array_length(c.lesson_data), COALESCE(c.language, 'en'),
           c.lesson_data
      INTO v_course_title, v_lesson_count, v_course_language, v_course_lessons
    FROM public.courses AS c
    WHERE c.id::text = substring(p_course_key FROM 11)
      AND c.status = 'approved';
  ELSE
    RAISE EXCEPTION 'Course key is invalid.';
  END IF;

  IF v_course_title IS NULL OR COALESCE(v_lesson_count, 0) < 1 THEN
    RAISE EXCEPTION 'Course lessons are not available for assessment.';
  END IF;

  SELECT assessment.questions, assessment.question_count, assessment.pass_percent,
         assessment.time_limit_minutes, assessment.max_attempts_per_day, assessment.lesson_quizzes
    INTO v_bank, v_question_count, v_pass_percent, v_time_limit, v_daily_limit, v_lesson_quizzes
  FROM public.sport_education_assessments AS assessment
  WHERE assessment.course_key = p_course_key;
  IF v_bank IS NULL OR pg_catalog.jsonb_array_length(v_bank) < v_question_count THEN
    RAISE EXCEPTION 'This course assessment has not been configured yet.';
  END IF;

  IF p_assessment_type = 'lesson' THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_catalog.jsonb_array_elements(v_course_lessons) AS lesson(value)
      WHERE (lesson.value->>'n')::INTEGER = p_lesson_number
    ) THEN
      RAISE EXCEPTION 'Lesson number is outside this course.';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.sport_education_lesson_progress AS progress
      WHERE progress.user_id = v_user_id
        AND progress.course_key = p_course_key
        AND progress.lesson_number = p_lesson_number
    ) THEN
      RAISE EXCEPTION 'Read this lesson before taking its quiz.';
    END IF;
    v_question_set := v_lesson_quizzes->p_lesson_number::text;
    v_question_count := 5;
    v_pass_percent := 60;
    v_time_limit := NULL;
    IF v_question_set IS NULL OR pg_catalog.jsonb_array_length(v_question_set) < v_question_count THEN
      RAISE EXCEPTION 'The quiz for this lesson has not been configured yet.';
    END IF;
  ELSE
    IF EXISTS (
      SELECT 1 FROM pg_catalog.jsonb_array_elements(v_course_lessons) AS lesson(value)
      WHERE NOT EXISTS (
        SELECT 1 FROM public.sport_education_lesson_progress AS progress
        WHERE progress.user_id = v_user_id
          AND progress.course_key = p_course_key
          AND progress.lesson_number = (lesson.value->>'n')::INTEGER
      )
    ) THEN
      RAISE EXCEPTION 'Read all % lessons before starting the final test.', v_lesson_count;
    END IF;

    IF EXISTS (
      SELECT 1 FROM pg_catalog.jsonb_array_elements(v_course_lessons) AS lesson(value)
      WHERE NOT EXISTS (
        SELECT 1 FROM public.sport_education_attempts AS attempt
        WHERE attempt.user_id = v_user_id
          AND attempt.course_key = p_course_key
          AND attempt.assessment_type = 'lesson'
          AND attempt.lesson_number = (lesson.value->>'n')::INTEGER
          AND attempt.passed
      )
    ) THEN
      RAISE EXCEPTION 'Pass every lesson quiz before starting the final test.';
    END IF;

    v_question_set := v_bank;
    SELECT count(*) INTO v_today_attempts
    FROM public.sport_education_exam_sessions AS session
    WHERE session.user_id = v_user_id
      AND session.course_key = p_course_key
      AND session.assessment_type = 'final'
      AND session.started_at >= pg_catalog.date_trunc('day', pg_catalog.now());
    IF v_today_attempts >= v_daily_limit THEN
      RAISE EXCEPTION 'Daily attempt limit reached. Try again tomorrow.';
    END IF;
  END IF;

  SELECT pg_catalog.jsonb_agg(selected.question)
    INTO v_snapshot
  FROM (
    SELECT question AS question
    FROM pg_catalog.jsonb_array_elements(v_question_set) AS bank(question)
    ORDER BY pg_catalog.random()
    LIMIT v_question_count
  ) AS selected;

  SELECT pg_catalog.jsonb_agg(
    pg_catalog.jsonb_build_object(
      'id', question.value->'id',
      'prompt', question.value->'prompt',
      'options', question.value->'options'
    ) ORDER BY question.ordinality
  )
    INTO v_public_questions
  FROM pg_catalog.jsonb_array_elements(v_snapshot) WITH ORDINALITY AS question(value, ordinality);

  INSERT INTO public.sport_education_exam_sessions
    (user_id, course_key, assessment_type, lesson_number, course_title,
     questions_snapshot, pass_percent, expires_at)
  VALUES
    (v_user_id, p_course_key, p_assessment_type, p_lesson_number, v_course_title,
     v_snapshot, v_pass_percent,
     CASE WHEN v_time_limit IS NULL THEN NULL
       ELSE pg_catalog.now() + pg_catalog.make_interval(mins => v_time_limit) END)
  RETURNING id, expires_at INTO v_session_id, v_expires_at;

  RETURN pg_catalog.jsonb_build_object(
    'attempt_id', v_session_id,
    'course_key', p_course_key,
    'assessment_type', p_assessment_type,
    'lesson_number', p_lesson_number,
    'course_title', v_course_title,
    'course_language', v_course_language,
    'questions', v_public_questions,
    'question_count', v_question_count,
    'pass_percent', v_pass_percent,
    'time_limit_minutes', v_time_limit,
    'expires_at', v_expires_at
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_sport_education_assessment(
  p_attempt_id UUID,
  p_answers JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := (select auth.uid());
  v_session public.sport_education_exam_sessions%ROWTYPE;
  v_question JSONB;
  v_user_answer JSONB;
  v_selected_index INTEGER;
  v_score INTEGER := 0;
  v_question_count INTEGER;
  v_passed BOOLEAN;
  v_name TEXT;
  v_role TEXT;
  v_attempt_id UUID;
  v_certificate JSONB;
  v_answer_log JSONB := '[]'::jsonb;
  v_review JSONB := '[]'::jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Sign in to submit the course assessment.';
  END IF;
  IF jsonb_typeof(p_answers) <> 'array' THEN
    RAISE EXCEPTION 'Assessment answers must be submitted as a list.';
  END IF;

  SELECT * INTO v_session
  FROM public.sport_education_exam_sessions AS session
  WHERE session.id = p_attempt_id AND session.user_id = v_user_id
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Assessment session was not found.';
  END IF;
  IF v_session.submitted_at IS NOT NULL THEN
    RAISE EXCEPTION 'This assessment has already been submitted.';
  END IF;
  IF v_session.expires_at IS NOT NULL AND v_session.expires_at <= pg_catalog.now() THEN
    RAISE EXCEPTION 'Assessment time expired. Start a new attempt.';
  END IF;

  v_question_count := pg_catalog.jsonb_array_length(v_session.questions_snapshot);
  FOR v_question IN SELECT value FROM pg_catalog.jsonb_array_elements(v_session.questions_snapshot)
  LOOP
    SELECT answer.value INTO v_user_answer
    FROM pg_catalog.jsonb_array_elements(p_answers) AS answer(value)
    WHERE answer.value->>'question_id' = v_question->>'id'
    LIMIT 1;

    IF COALESCE(v_user_answer->>'option_index', '') ~ '^[0-3]$' THEN
      v_selected_index := (v_user_answer->>'option_index')::INTEGER;
    ELSE
      v_selected_index := -1;
    END IF;

    IF v_selected_index = (v_question->>'answer_index')::INTEGER THEN
      v_score := v_score + 1;
    END IF;

    v_answer_log := v_answer_log || pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object(
        'question_id', v_question->'id',
        'option_index', v_selected_index
      )
    );
    v_review := v_review || pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object(
        'question_id', v_question->'id',
        'selected_option', v_selected_index,
        'correct_option', v_question->'answer_index',
        'explanation', v_question->'explanation'
      )
    );
    v_user_answer := NULL;
  END LOOP;

  v_passed := v_score * 100 >= v_question_count * v_session.pass_percent;
  SELECT p.role INTO v_role
  FROM public.profiles AS p WHERE p.id = v_user_id;
  SELECT COALESCE(
    (SELECT NULLIF(pg_catalog.btrim(p.full_name), '')
     FROM public.profiles AS p WHERE p.id = v_user_id),
    NULLIF(pg_catalog.btrim(auth.jwt()->'user_metadata'->>'full_name'), ''),
    NULLIF(pg_catalog.btrim(auth.jwt()->'user_metadata'->>'name'), '')
  ) INTO v_name;
  IF NULLIF(pg_catalog.btrim(v_name), '') IS NULL THEN
    RAISE EXCEPTION 'Add your full name to your SportBridge profile before submitting.';
  END IF;

  UPDATE public.sport_education_exam_sessions
  SET submitted_at = pg_catalog.now()
  WHERE id = p_attempt_id;

  INSERT INTO public.sport_education_attempts
    (session_id, user_id, user_full_name, user_role, course_key, assessment_type,
     lesson_number, course_title, score, question_count, pass_percent, passed, submitted_answers)
  VALUES
    (p_attempt_id, v_user_id, v_name, COALESCE(v_role, 'user'), v_session.course_key,
     v_session.assessment_type, v_session.lesson_number, v_session.course_title,
     v_score, v_question_count, v_session.pass_percent, v_passed, v_answer_log)
  RETURNING id INTO v_attempt_id;

  IF v_passed AND v_session.assessment_type = 'final' THEN
    INSERT INTO public.sport_education_certificates
      (user_id, user_full_name, user_role, course_key, course_title, attempt_id, serial_number)
    VALUES
      (v_user_id, v_name, COALESCE(v_role, 'user'), v_session.course_key,
       v_session.course_title, v_attempt_id,
       'SB-' || pg_catalog.to_char(pg_catalog.now(), 'YYYYMMDD') || '-' ||
       pg_catalog.upper(pg_catalog.substr(pg_catalog.replace(gen_random_uuid()::text, '-', ''), 1, 12)))
    ON CONFLICT (user_id, course_key) DO NOTHING
    RETURNING pg_catalog.jsonb_build_object(
      'full_name', user_full_name,
      'course_title', course_title,
      'serial_number', serial_number,
      'verification_id', verification_id,
      'issued_at', issued_at
    ) INTO v_certificate;

    IF v_certificate IS NULL THEN
      SELECT pg_catalog.jsonb_build_object(
        'full_name', certificate.user_full_name,
        'course_title', certificate.course_title,
        'serial_number', certificate.serial_number,
        'verification_id', certificate.verification_id,
        'issued_at', certificate.issued_at
      ) INTO v_certificate
      FROM public.sport_education_certificates AS certificate
      WHERE certificate.user_id = v_user_id
        AND certificate.course_key = v_session.course_key;
    END IF;
  END IF;

  RETURN pg_catalog.jsonb_build_object(
    'passed', v_passed,
    'score', v_score,
    'question_count', v_question_count,
    'pass_percent', v_session.pass_percent,
    'assessment_type', v_session.assessment_type,
    'lesson_number', v_session.lesson_number,
    'course_title', v_session.course_title,
    'certificate', v_certificate,
    'review', v_review
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.verify_sport_education_certificate(p_verification_id TEXT)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_certificate JSONB;
BEGIN
  SELECT pg_catalog.jsonb_build_object(
    'valid', TRUE,
    'full_name', certificate.user_full_name,
    'course_title', certificate.course_title,
    'serial_number', certificate.serial_number,
    'verification_id', certificate.verification_id,
    'issued_at', certificate.issued_at
  ) INTO v_certificate
  FROM public.sport_education_certificates AS certificate
  WHERE pg_catalog.lower(certificate.verification_id::text) =
        pg_catalog.lower(pg_catalog.btrim(p_verification_id));

  RETURN COALESCE(v_certificate, pg_catalog.jsonb_build_object('valid', FALSE));
END;
$$;

REVOKE ALL ON FUNCTION public.mark_sport_education_lesson_read(TEXT, INTEGER) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.start_sport_education_assessment(TEXT, TEXT, INTEGER) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.submit_sport_education_assessment(UUID, JSONB) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.verify_sport_education_certificate(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_sport_education_course(JSONB, JSONB, JSONB) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.update_sport_education_course(UUID, JSONB, JSONB, JSONB) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_sport_education_course_assessments(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_sport_education_course(JSONB, JSONB, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_sport_education_course(UUID, JSONB, JSONB, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_sport_education_course_assessments(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_sport_education_lesson_read(TEXT, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.start_sport_education_assessment(TEXT, TEXT, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_sport_education_assessment(UUID, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_sport_education_certificate(TEXT) TO anon, authenticated;

SELECT 'Sport Education + Player Roster schema created successfully' AS status;
