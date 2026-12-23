# Requirements Document

## Introduction

SportBridge has two backends sharing one repository: a Laravel/MySQL application served locally via XAMPP (`football_connect`, `football_connect_basketball`, `football_connect_admin`) and a Supabase/Postgres backend for the React frontend (`frontend/`, SQL under `supabase/`). The user requested a full audit: verify every SQL file, verify the local server, produce the definitive list of SQL to run, and find and fix every code, logic, and function error.

The audit confirmed the local MySQL server is healthy and fully migrated, but found concrete defects: local databases are unseeded so no login is possible, `.env` contains duplicate keys that override each other and committed secrets, the Supabase README references SQL files missing from disk, and a full code review with fixes is still outstanding. These requirements define what "fixed" means.

## Requirements

### 1. Local database is usable

1.1 WHEN `php artisan db:seed --class=AdminSeeder` runs against the local MySQL connection THEN the system SHALL create exactly one active super-admin user matching the `ADMIN_NAME`/`ADMIN_EMAIL`/`ADMIN_PASSWORD` values in `.env`, and running it twice SHALL NOT duplicate or corrupt that user.

1.2 WHEN the documented local seeding command runs THEN demo accounts for every role (admin, academy, agent, coach, player) SHALL exist in the football database, and each SHALL be able to authenticate with its documented password. Basketball demo seeding is deferred by user decision: the basketball tables SHALL remain migrated and intact, and reintroducing basketball demo data is tracked as a deferred task rather than part of this pass.

1.3 WHEN seeding and migrations complete THEN every table referenced by Laravel models, controllers, seeders, and routes SHALL exist in `football_connect`, `football_connect_basketball`, or `football_connect_admin` as appropriate, with all columns those classes reference.

1.4 WHEN `php artisan migrate:status` runs for the default connection THEN it SHALL report no pending and no failed migrations.

### 2. Environment configuration is clean and safe

2.1 WHEN `.env` is parsed THEN every key SHALL appear at most once; the duplicate `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` pairs SHALL be collapsed to the single production-project pair so no placeholder value can override a real one.

2.2 WHEN the repository is committed THEN tracked files SHALL NOT contain live secrets (SMTP password, Supabase service-role key, VAPID private key, admin password); `.env.example` SHALL carry placeholders only, and the real values SHALL remain only in the untracked local `.env` and in the credential stores they belong to.

2.3 WHEN a Supabase credential in `.env` is unused or still a placeholder (`SUPABASE_DB_PASSWORD`, stale anon keys) THEN it SHALL be removed or replaced with a documented placeholder so the effective configuration is unambiguous.

### 3. Supabase SQL is complete, ordered, and correct

3.1 The repository SHALL contain a verified runbook stating the exact ordered SQL files to execute for a fresh Supabase project and the additional ordered files to execute for an existing project.

3.2 WHEN the runbook or any `supabase/` document references a SQL file THEN that file SHALL exist in the repository; the currently missing `fix-public-badge-relationships.sql`, `trust-safety-upgrade.sql`, `patch-missing-columns.sql`, `seed-local-demo-accounts.sql`, and `seed.sql` SHALL be restored with correct content or every reference to them SHALL be corrected.

3.3 WHEN each SQL file under `supabase/` (including `demo/` and `migrations/`) is reviewed THEN every statement referencing a table, column, function, role, or policy SHALL resolve against objects created earlier in the documented run order, and any reference that cannot resolve SHALL be fixed by correcting the statement, the dependency order, or the file that defines the object.

3.4 WHEN `schema.sql` or any file documented as re-runnable is executed a second time on a conforming project THEN it SHALL complete without fatal errors (guarded drops, `on conflict` clauses, or `if exists` checks as appropriate).

3.5 WHEN the demo SQL scripts are executed in their documented step order THEN step6 verification SHALL pass with the accounts it creates, and no demo step SHALL reference emails, ids, or columns not created by earlier steps.

### 4. Application code defects are found and fixed

4.1 WHEN the Laravel backend (bootstrap, config, routes, middleware, controllers, requests, models including `Basketball/*` and `Admin/*`, policies, services, jobs, events, notifications, imports, console commands) is reviewed THEN every defect that breaks runtime behavior — undefined references, wrong database connection usage, impossible cross-database joins, unregistered policies or middleware aliases, missing notifications tables or channels, broken route bindings — SHALL be fixed with a minimal diff.

4.2 WHEN the React frontend (`frontend/src/**`, `frontend/public/sw.js`, `api/notify.js`, `resources/js/modules/**`) is reviewed THEN every defect that breaks runtime behavior — imports of missing exports, undefined variables, broken form validation, push/VAPID wiring errors, use of service-role keys in browser-reachable code, env keys absent from `.env.example` — SHALL be fixed with a minimal diff.

4.3 WHEN the Laravel test suite runs locally after the fixes THEN every test that failed due to an audited defect SHALL pass, and the final suite result SHALL be recorded.

4.4 WHEN the frontend production build runs after the fixes THEN it SHALL complete without build errors.

4.5 WHEN a previously recorded failing behavior from the root-level `phpunit_*.txt` / `test_*.txt` snapshots is caused by a code defect THEN the corresponding code SHALL be fixed or, if the snapshot records an environment-only failure, the cause SHALL be documented.

### 5. Local serving is unambiguous

5.1 WHEN a developer follows the updated setup notes on this machine THEN the documented commands SHALL unambiguously start the Laravel app (matching `APP_URL=http://localhost:8000` via `php artisan serve`) and state the Apache/`public/index.php` alternative, including required PHP extensions and the XAMPP MySQL prerequisite.

5.2 WHEN the repository's deployment configuration and documentation are reviewed THEN every Netlify reference, script, or document SHALL have been removed or rewritten to Vercel-only wording, so the React frontend and its serverless email function (`api/notify.js`) deploy exclusively through the existing Vercel configuration, with no Netlify project, variable, or site referenced anywhere in the repository. Deleting any live Netlify project remains an operator action outside the repository.

### 6. Workspace hygiene

6.1 WHEN the fix work completes THEN audit scratch files (`kiro_check.ps1`, root-level `phpunit_*.txt`, `test_*.txt`, `test2.txt`) SHALL be deleted or moved under an ignored path, and no user-authored document or asset SHALL be removed.

### 7. Security system is reviewed and hardened

7.1 WHEN the security review runs THEN it SHALL cover authentication and session handling, registration/verification flows, role/status middleware enforcement, upload validation and storage bucket boundaries, notification and push-subscription endpoints, API token issuance, security headers/CSP, rate limiting on sensitive routes, `.env`/secret handling, and Supabase RLS posture, and SHALL record each finding with severity and file references.

7.2 WHEN a reviewed gap has a safe, locally verifiable fix (for example enforcing the notify endpoint's shared secret, throttling login/report/auth-sensitive routes, or completing security headers) THEN it SHALL be fixed with a minimal diff that keeps the local test suite and frontend build green.

7.3 A `SECURITY-NOTES.md` at the repository root SHALL document the remaining improvements that require operator action — credential rotation for every secret exposed in the tracked `.env`, production HTTPS/session-cookie flags, stricter CSP, Supabase RLS audit steps, and git-history purge guidance — each with priority and owner action.

## Glossary

- **Football database** — the default MySQL connection database `football_connect`.
- **Basketball database** — the separate MySQL database `football_connect_basketball` used by `app/Models/Basketball/*`.
- **Admin database** — `football_connect_admin`, holding super-admin snapshot tables written by `admin:sync-user-records`.
- **Supabase backend** — the Postgres project backing the React frontend in `frontend/`, configured by the SQL files under `supabase/`.
- **Runbook** — the ordered list of SQL files to execute for a fresh or existing Supabase project.

## Non-goals

- Migrating production Supabase data or altering the live Supabase project.
- Rotating live credentials on external providers (documented instead; rotation happens outside this repo).
- Redesigning features, refactors beyond the minimal fixes, or changing the football/basketball/admin database split.
- Bulk basketball demo seeding (`BasketballDemoSeeder`) in this pass — deferred by user decision ("soon, not now"); the seeder, its migrations, and its models stay intact and ready for a one-line re-enable later.
