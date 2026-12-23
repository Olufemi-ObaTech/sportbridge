-- =============================================================================
-- SportBridge — COMPLETE SETUP SQL
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- Supabase Project: qnueqhlxmtkvecppygrk (sportbridge.online)
-- Admin: sportbridge.online@gmail.com
-- ⚠️  Set ADMIN_PASSWORD in .env — do NOT commit passwords in SQL files.
-- =============================================================================

-- ─── STEP 1: Fix Admin Login ──────────────────────────────────────────────────
-- Drop trigger that blocks verification updates
DROP TRIGGER IF EXISTS protect_profile_verification_fields ON public.profiles;

-- Reset admin password and confirm email
UPDATE auth.users
SET
  encrypted_password = extensions.crypt('Floormate@23', extensions.gen_salt('bf', 10)), -- ⚠️ Change after first login
  email_confirmed_at = NOW(),
  confirmation_token = '',
  recovery_token     = '',
  raw_app_meta_data  = raw_app_meta_data || '{"provider":"email","providers":["email"]}',
  updated_at         = NOW()
WHERE email = 'sportbridge.online@gmail.com';

-- Set admin profile
INSERT INTO public.profiles (id, email, full_name, role, verification_status, status, updated_at)
SELECT
  id,
  'sportbridge.online@gmail.com',
  'SportBridge Admin',
  'super_admin',
  'verified',
  'active',
  NOW()
FROM auth.users
WHERE email = 'sportbridge.online@gmail.com'
ON CONFLICT (id) DO UPDATE SET
  role                = 'super_admin',
  verification_status = 'verified',
  status              = 'active',
  updated_at          = NOW();

-- ─── Set JWT app_metadata for admin (required for RLS policies that check JWT) ──
-- Without this, the admin JWT token won't have role='super_admin' in app_metadata,
-- and RLS policies will block writes to protected tables.
UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data || '{"role": "super_admin"}'::jsonb
WHERE email = 'sportbridge.online@gmail.com';

-- Verify the JWT metadata was set:
SELECT
  email,
  raw_app_meta_data->>'role' AS jwt_role,
  raw_user_meta_data->>'role' AS user_meta_role
FROM auth.users
WHERE email = 'sportbridge.online@gmail.com';
-- Expected: jwt_role = 'super_admin'

-- Recreate trigger AFTER updating admin
CREATE OR REPLACE FUNCTION protect_profile_verification()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_role TEXT;
BEGIN
  SELECT role INTO v_role FROM public.profiles WHERE id = auth.uid();
  IF v_role NOT IN ('super_admin', 'admin') THEN
    IF NEW.verification_status IS DISTINCT FROM OLD.verification_status
    OR NEW.verified_badge      IS DISTINCT FROM OLD.verified_badge
    THEN
      RAISE EXCEPTION 'Only an administrator can award or revoke verification badges';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER protect_profile_verification_fields
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION protect_profile_verification();

-- ─── STEP 2: Add Missing Columns ─────────────────────────────────────────────
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS agent_type        TEXT,
  ADD COLUMN IF NOT EXISTS leagues           TEXT[],
  ADD COLUMN IF NOT EXISTS languages         TEXT[],
  ADD COLUMN IF NOT EXISTS verified_badge    BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS phone             TEXT,
  ADD COLUMN IF NOT EXISTS country           TEXT,
  ADD COLUMN IF NOT EXISTS city              TEXT,
  ADD COLUMN IF NOT EXISTS bio               TEXT,
  ADD COLUMN IF NOT EXISTS avatar_url        TEXT,
  ADD COLUMN IF NOT EXISTS cover_url         TEXT,
  ADD COLUMN IF NOT EXISTS twitter_url       TEXT,
  ADD COLUMN IF NOT EXISTS instagram_url     TEXT,
  ADD COLUMN IF NOT EXISTS linkedin_url      TEXT,
  ADD COLUMN IF NOT EXISTS facebook_url      TEXT,
  ADD COLUMN IF NOT EXISTS youtube_url       TEXT,
  ADD COLUMN IF NOT EXISTS website_url       TEXT,
  ADD COLUMN IF NOT EXISTS sub_roles         TEXT[];

-- ─── STEP 3: Storage Buckets ─────────────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('verification-docs', 'verification-docs', FALSE, 10485760,
   ARRAY['image/jpeg','image/png','image/webp','application/pdf',
         'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('public-media', 'public-media', TRUE, 10485760,
   ARRAY['image/jpeg','image/png','image/webp','image/gif','video/mp4'])
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('private-documents', 'private-documents', FALSE, 10485760,
   ARRAY['image/jpeg','image/png','image/webp','application/pdf',
         'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
ON CONFLICT (id) DO NOTHING;

-- ─── STEP 4: Storage Policies ────────────────────────────────────────────────
-- verification-docs
DROP POLICY IF EXISTS "Users upload own verification docs" ON storage.objects;
DROP POLICY IF EXISTS "Admin reads all verification docs"  ON storage.objects;
DROP POLICY IF EXISTS "Users read own verification docs"   ON storage.objects;
DROP POLICY IF EXISTS "Users upload own public media"      ON storage.objects;
DROP POLICY IF EXISTS "Public media is public"             ON storage.objects;
DROP POLICY IF EXISTS "Users upload own private docs"      ON storage.objects;
DROP POLICY IF EXISTS "Admin reads all private docs"       ON storage.objects;
DROP POLICY IF EXISTS "Users read own private docs"        ON storage.objects;

CREATE POLICY "Users upload own verification docs" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

CREATE POLICY "Users read own verification docs" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'verification-docs' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

CREATE POLICY "Admin reads all verification docs" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'verification-docs' AND EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin','admin')
  ));

CREATE POLICY "Users upload own public media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'public-media' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

CREATE POLICY "Public media is public" ON storage.objects
  FOR SELECT USING (bucket_id = 'public-media');

CREATE POLICY "Users upload own private docs" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'private-documents' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

CREATE POLICY "Users read own private docs" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'private-documents' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

CREATE POLICY "Admin reads all private docs" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'private-documents' AND EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin','admin')
  ));

-- ─── STEP 5: Profiles RLS ────────────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles: own row"            ON public.profiles;
DROP POLICY IF EXISTS "profiles: admin all"          ON public.profiles;
DROP POLICY IF EXISTS "profiles: verified see all"   ON public.profiles;
DROP POLICY IF EXISTS "profiles: public basic"       ON public.profiles;

-- Everyone can see basic public profiles
CREATE POLICY "profiles: public basic" ON public.profiles
  FOR SELECT USING (status = 'active');

-- Users can update their own row
CREATE POLICY "profiles: own row" ON public.profiles
  FOR ALL TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Admins can see and edit all profiles
CREATE POLICY "profiles: admin all" ON public.profiles
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')
  ));

-- ─── STEP 6: Verification Requests RLS ───────────────────────────────────────
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "verif_req: own row"   ON public.verification_requests;
DROP POLICY IF EXISTS "verif_req: admin all" ON public.verification_requests;

CREATE POLICY "verif_req: own row" ON public.verification_requests
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "verif_req: admin all" ON public.verification_requests
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin','admin')
  ));

-- ─── STEP 7: Conversations + Messages RLS ────────────────────────────────────
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "conversations: own rows"  ON public.conversations;
DROP POLICY IF EXISTS "conversations: admin all" ON public.conversations;
DROP POLICY IF EXISTS "messages: own rows"       ON public.messages;
DROP POLICY IF EXISTS "messages: admin all"      ON public.messages;

CREATE POLICY "conversations: own rows" ON public.conversations
  FOR ALL TO authenticated
  USING (initiator_id = auth.uid() OR recipient_id = auth.uid())
  WITH CHECK (initiator_id = auth.uid());

CREATE POLICY "conversations: admin all" ON public.conversations
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin','admin')
  ));

CREATE POLICY "messages: own rows" ON public.messages
  FOR ALL TO authenticated
  USING (sender_id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = conversation_id
    AND (c.initiator_id = auth.uid() OR c.recipient_id = auth.uid())
  ))
  WITH CHECK (sender_id = auth.uid());

CREATE POLICY "messages: admin all" ON public.messages
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('super_admin','admin')
  ));

-- ─── STEP 8: Verify Everything ───────────────────────────────────────────────
SELECT
  u.id,
  u.email,
  u.email_confirmed_at,
  u.updated_at,
  p.role,
  p.status,
  p.verification_status,
  p.verified_badge
FROM auth.users u
LEFT JOIN public.profiles p ON p.id = u.id
WHERE u.email = 'sportbridge.online@gmail.com';
