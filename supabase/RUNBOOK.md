# SportBridge — Supabase SQL Runbook

**Admin email:** `sportbridge.online@gmail.com`  
**Production project:** `qnueqhlxmtkvecppygrk`  
**Supabase SQL Editor:** https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new

> Run each file by copying its full contents into the SQL Editor → New Query → Run.
> Each file is transaction-wrapped or idempotent unless noted otherwise.

---

## SECTION 1 — Fresh Project Setup (run in this exact order)

| Step | File | What it does |
|------|------|-------------|
| 1 | `supabase/schema.sql` | Creates all 40+ tables, RLS policies, triggers, helper functions, storage buckets. **Start here on a new project.** |
| 2 | `supabase/migrations/20261027000000_sports_analyst_support.sql` | Adds `sports_analyst` role, coach-profile provisioning, manager job/recommendation permissions, community media upload limit. |
| 3 | `supabase/migrations/20261218000000_split_anon_rls_admin_policies.sql` | Separates public and authenticated read policies so anonymous requests never invoke admin-only helper functions. |
| 4 | `supabase/migrations/20261219000000_security_events.sql` | Creates the security-event inbox used by the admin dashboard. |
| 5 | `supabase/patch-player-search-permissions.sql` | Grants anonymous read access to player search columns. ⚠️ Uses broad `USING(true)` policies — intentional for search functionality. |
| 6 | `supabase/fix-profiles-rls.sql` | Tightens profile Row Level Security. Run this AFTER schema.sql. |
| 7 | `supabase/fix-members-directory.sql` | Fixes member-directory query permissions. |
| 8 | `supabase/fix-feed-media.sql` | Patches media-asset visibility and feed-post storage policies. |
| 9 | `supabase/fix-availability-constraint.sql` | Sets the `players.availability` check constraint to support all years 2026–2030 (Jan + Jul). **Run this to enable the full availability dropdown.** |
| 10 | `supabase/fix-groups-rls.sql` | **Run BEFORE groups-schema.sql** — creates `user_is_group_member()` and `user_is_group_admin()` SECURITY DEFINER helper functions that prevent infinite RLS recursion. |
| 11 | `supabase/groups-schema.sql` | Creates groups/communities tables. Requires step 10 first (functions must exist before the policies that call them). |
| 11 | `supabase/sport-education-schema.sql` | Creates sport-education tables (courses, enrollments, exams). |
| 12 | `supabase/ofa-courses-seed.sql` | Seeds Olufunke Football Academy and SportBridge courses. Requires step 11. |
| 13 | `supabase/welcome-message-trigger.sql` | Sends welcome notification on new user signup. |
| 14 | `supabase/FINAL-seed-60-users.sql` | Seeds 60 mixed demo users (20 players, 15 coaches, 10 agents, 10 analysts, 5 academies). All emails end in `@sportbridge.test`. Run STEP1-cleanup.sql first. |
| 15 | `supabase/seed-demo-photos.sql` | Seeds avatar URLs and media assets for demo accounts only (`@sportbridge.test` / `@sportbridge.demo`). Safe to re-run — DELETE is scoped to `seed/%` paths on demo accounts. |

---

## SECTION 2 — Admin Account Setup

After running Section 1, set up the super-admin account.

### Step A — Create the admin user in Supabase Auth
Go to **Supabase Dashboard → Authentication → Users → Add User**, and create:
- Email: `sportbridge.online@gmail.com`
- Password: `[your chosen password — same as ADMIN_PASSWORD in .env]`
- **Check "Auto Confirm User"**

### Step B — Promote to super_admin
Run this SQL in the SQL Editor:

```sql
UPDATE public.profiles
SET role = 'super_admin', status = 'active', verification_status = 'verified', updated_at = now()
WHERE email = 'sportbridge.online@gmail.com';

-- Verify
SELECT email, role, status, verification_status FROM public.profiles WHERE role = 'super_admin';
```

### Step C — Set JWT app_metadata (REQUIRED for curriculum editing)

The RLS policies on `sport_education_assessments` and `sport_education_curriculum` check `auth.jwt()->'app_metadata'->>'role'`. This is different from `profiles.role` — it lives in the JWT token itself and must be set separately.

Run this SQL in Supabase SQL Editor:

```sql
UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data || '{"role": "super_admin"}'::jsonb
WHERE email = 'sportbridge.online@gmail.com';
```

Then **sign out and sign back in** so your browser gets a fresh JWT with the updated metadata.

**Verify it worked:**
```sql
SELECT email, raw_app_meta_data->>'role' AS jwt_role
FROM auth.users
WHERE email = 'sportbridge.online@gmail.com';
```
Expected: `jwt_role = 'super_admin'`

### Step D — If the profile row doesn't exist yet, run:
`supabase/demo/step2-admin.sql`
> ⚠️ This file has a hardcoded password placeholder `change-me-on-first-run` — replace it with your real password before running.

---

## SECTION 3 — Demo Data (LOCAL / TESTING ONLY — Never run on production)

Run in this exact order:

| Step | File | Description |
|------|------|-------------|
| 1 | `supabase/demo/step1-prepare.sql` | Extensions, constraint patches, missing profile columns. |
| 2 | `supabase/demo/step2-admin.sql` | Creates/resets the super-admin account. Replace password before running. |
| 3 | `supabase/demo/step3-coaches-analysts.sql` | Creates 10 coach and sports-analyst demo accounts (password: `Demo@SportBridge1!`). |
| 4 | `supabase/demo/step4-agents-clubs.sql` | Creates 10 agent and academy accounts plus club rows. |
| 5 | `supabase/demo/step5-players.sql` | Creates 28+ player demo accounts. |
| 6 | `supabase/demo/step6-verify-all.sql` | Verifies all 49 expected accounts exist and are active. |

**Additional demo scripts (run if needed):**
- `supabase/demo/disable-email-confirm.sql` — if demo accounts can't log in (email not confirmed)
- `supabase/demo/fix-login-now.sql` — resets demo passwords and confirms emails
- `supabase/demo/fix-demo-passwords.sql` — resets just passwords
- `supabase/demo/create-female-demo-accounts.sql` — adds female player/coach demo accounts
- `supabase/demo/setup-new-demo-profiles.sql` — sets up extended profile data for demo accounts
- `supabase/demo/delete-old-demo-accounts.sql` — removes old `@sportbridge.demo` accounts if migrating

**Bulk seed (60 real-world-style users):**
1. Run `supabase/STEP1-cleanup.sql` — clears existing demo data
2. Run `supabase/FINAL-seed-60-users.sql` — creates 60 international demo players, coaches, agents, clubs

> ⚠️ `FINAL-seed-60-users.sql` requires `COMPLETE-SETUP.sql` to have run first (adds `profiles.city` column).

---

## SECTION 4 — Existing Project Upgrades

If your Supabase project already has the base schema and you're adding new features:

| File | What it adds | When to run |
|------|-------------|-------------|
| `supabase/migrations/20261027000000_sports_analyst_support.sql` | Sports Analyst role + coach/manager permissions | First upgrade |
| `supabase/migrations/20261218000000_split_anon_rls_admin_policies.sql` | Split public/auth RLS policies | After 1027 |
| `supabase/migrations/20261219000000_security_events.sql` | Security event inbox | After 1218 |
| `supabase/fix-availability-constraint.sql` | Availability years 2026–2030 | Any time — idempotent |
| `supabase/groups-schema.sql` | Groups feature | Run fix-groups-rls.sql first, then groups-schema.sql |
| `supabase/sport-education-schema.sql` + `ofa-courses-seed.sql` | E-learning module | When activating education |

---

## SECTION 5 — Quick Fix SQL Snippets

Copy-paste these directly into Supabase SQL Editor:

### Promote user to super_admin
```sql
UPDATE public.profiles
SET role = 'super_admin', status = 'active', verification_status = 'verified', updated_at = now()
WHERE email = 'sportbridge.online@gmail.com';
```

### Check admin exists
```sql
SELECT id, email, role, status, verification_status
FROM public.profiles
WHERE role = 'super_admin';
```

### Fix availability constraint (all years 2026–2030)
```sql
ALTER TABLE public.players DROP CONSTRAINT IF EXISTS players_availability_check;
ALTER TABLE public.players ADD CONSTRAINT players_availability_check
  CHECK (availability IN (
    'available_now',
    'available_jan_2026','available_jul_2026',
    'available_jan_2027','available_jul_2027',
    'available_jan_2028','available_jul_2028',
    'available_jan_2029','available_jul_2029',
    'available_jan_2030','available_jul_2030',
    'under_contract'
  ));
```

### Confirm all demo accounts (if demo logins fail)
```sql
UPDATE auth.users
SET email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
WHERE email_confirmed_at IS NULL;
```

### Check how many users exist
```sql
SELECT role, status, COUNT(*)
FROM public.profiles
GROUP BY role, status
ORDER BY role, status;
```

### Reset a user's password (replace email and password)
```sql
UPDATE auth.users
SET encrypted_password = extensions.crypt('NewPassword123!', extensions.gen_salt('bf', 10)),
    updated_at = now()
WHERE email = 'user@example.com';
```

---

## Key Findings & Warnings

| Severity | Issue | File | Action |
|----------|-------|------|--------|
| ✅ RESOLVED | `COMPLETE-SETUP.sql` previously contained a hardcoded admin password — replaced with a `[YOUR-ADMIN-PASSWORD]` placeholder | `supabase/COMPLETE-SETUP.sql` | Supply the real `ADMIN_PASSWORD` from `.env` when running |
| ⚠️ MEDIUM | `patch-player-search-permissions.sql` uses broad `USING(true)` RLS policies | `supabase/patch-player-search-permissions.sql` | Intentional for search — confirm before production |
| ✅ FIXED | `groups-schema.sql` had self-referential RLS policies causing infinite recursion | `supabase/groups-schema.sql`, `supabase/fix-groups-rls.sql` | Fixed — run `fix-groups-rls.sql` then `groups-schema.sql` |
| ℹ️ INFO | `FINAL-seed-60-users.sql` requires `COMPLETE-SETUP.sql` first | `supabase/FINAL-seed-60-users.sql` | Run COMPLETE-SETUP first to add `profiles.city` |
| ℹ️ INFO | `step2-admin.sql` has placeholder password `change-me-on-first-run` | `supabase/demo/step2-admin.sql` | Replace with real password before running |

---

*Last updated: SportBridge audit-and-fix pass. Admin email: sportbridge.online@gmail.com*
