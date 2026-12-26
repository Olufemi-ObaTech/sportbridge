-- =============================================================================
-- SportBridge — International AI Scout Reports Schema
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.ai_scout_reports (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id        UUID REFERENCES public.players(id) ON DELETE CASCADE,
  video_url        TEXT NOT NULL,
  scouted_by_id    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  report_data      JSONB NOT NULL,
  overall_score    INTEGER CHECK (overall_score BETWEEN 1 AND 99),
  grade            TEXT,
  analysis_method  TEXT DEFAULT 'Smart Analysis',
  is_public        BOOLEAN DEFAULT FALSE,
  admin_reviewed   BOOLEAN DEFAULT FALSE,
  admin_notes      TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (player_id, video_url, scouted_by_id)
);

ALTER TABLE public.ai_scout_reports ENABLE ROW LEVEL SECURITY;

-- Scout/admin who generated the report can read it
DROP POLICY IF EXISTS "ai_scout_reports: scouted_by read" ON public.ai_scout_reports;
CREATE POLICY "ai_scout_reports: scouted_by read" ON public.ai_scout_reports
  FOR SELECT TO authenticated
  USING (scouted_by_id = auth.uid() OR (auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));

-- Player can read their own reports
DROP POLICY IF EXISTS "ai_scout_reports: player read" ON public.ai_scout_reports;
CREATE POLICY "ai_scout_reports: player read" ON public.ai_scout_reports
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.profile_id = auth.uid()));

-- Only authenticated users can insert
DROP POLICY IF EXISTS "ai_scout_reports: insert" ON public.ai_scout_reports;
CREATE POLICY "ai_scout_reports: insert" ON public.ai_scout_reports
  FOR INSERT TO authenticated
  WITH CHECK (scouted_by_id = auth.uid());

-- Admin can update (add notes, mark reviewed)
DROP POLICY IF EXISTS "ai_scout_reports: admin update" ON public.ai_scout_reports;
CREATE POLICY "ai_scout_reports: admin update" ON public.ai_scout_reports
  FOR UPDATE TO authenticated
  USING ((auth.jwt()->'app_metadata'->>'role') IN ('super_admin','admin'));

GRANT SELECT, INSERT, UPDATE ON public.ai_scout_reports TO authenticated;

-- ─── Admin weekly digest view ───────────────────────────────────────────────
CREATE OR REPLACE VIEW public.ai_scout_weekly_digest AS
SELECT
  r.id,
  r.created_at,
  r.overall_score,
  r.grade,
  r.analysis_method,
  r.admin_reviewed,
  p.display_name     AS player_name,
  p.position         AS player_position,
  p.nationality      AS player_nationality,
  p.age              AS player_age,
  pr.full_name       AS scouted_by_name,
  pr.role            AS scouted_by_role,
  r.video_url,
  r.report_data->'summary'     AS ai_summary,
  r.report_data->'strengths'   AS strengths,
  r.report_data->'weaknesses'  AS weaknesses,
  r.report_data->'improvements' AS improvements
FROM public.ai_scout_reports r
JOIN public.players  p  ON p.id  = r.player_id
JOIN public.profiles pr ON pr.id = r.scouted_by_id
WHERE r.created_at >= NOW() - INTERVAL '7 days'
ORDER BY r.created_at DESC;

GRANT SELECT ON public.ai_scout_weekly_digest TO authenticated;

SELECT 'AI Scout schema created successfully' AS status;
