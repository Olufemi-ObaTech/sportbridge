-- =============================================================================
-- STEP 2 of 6 — Admin account
-- Password: [set your own password via ADMIN_PASSWORD in .env]
-- Safe to run multiple times — uses UPDATE if account already exists
-- =============================================================================

-- ── Reset password for existing admin ─────────────────────────────────────────
-- (This is the safe path — the admin was created when the Supabase project was set up)
update auth.users
set
-- NOTE: keep this literal in sync with ADMIN_PASSWORD in .env (the Supabase
-- SQL editor cannot read env vars, so it must be pasted in by hand), and
-- rotate it on first run.
  encrypted_password = extensions.crypt('change-me-on-first-run', extensions.gen_salt('bf', 10)),
  email_confirmed_at = coalesce(email_confirmed_at, now()),
  raw_user_meta_data = jsonb_set(
    coalesce(raw_user_meta_data, '{}'::jsonb),
    '{role}', '"super_admin"'
  ),
  updated_at = now()
where email = 'sportbridge.online@gmail.com';

-- ── Create profile row if it doesn't exist yet ─────────────────────────────────
insert into public.profiles (id, email, full_name, role, sport, status, verification_status, updated_at)
select
  u.id,
  'sportbridge.online@gmail.com',
  'SportBridge Admin',
  'super_admin',
  'football',
  'active',
  'verified',
  now()
from auth.users u
where u.email = 'sportbridge.online@gmail.com'
on conflict (id) do update
  set
    role                = 'super_admin',
    status              = 'active',
    verification_status = 'verified',
    updated_at          = now();

-- ── Confirm it worked ─────────────────────────────────────────────────────────
select
  u.email,
  p.role,
  p.status,
  p.verification_status,
  u.email_confirmed_at is not null    as email_confirmed,
  left(u.encrypted_password, 7)       as hash_prefix
from auth.users u
left join public.profiles p on p.id = u.id
where u.email = 'sportbridge.online@gmail.com';

-- Expected result:
--   email_confirmed = true
--   hash_prefix     = $2a$10 or $2b$10
--   role            = super_admin
--   status          = active
