# Implementation Plan: SportBridge Full Audit & Fix

## Overview

Tasks run linearly: environment hygiene first, then parallelizable audits (local seeding, Supabase SQL, Laravel backend, frontend), then verification passes, and finally documentation plus scratch cleanup. Each task records its evidence (log file or query result) because the foreground terminal is unreliable and results must remain provable.

## Tasks

## 1. Environment and configuration hygiene

- [x] 1.1 Deduplicate `.env`: collapse the two `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` pairs into one production pair, remove or placeholder-mark unused Supabase keys (`SUPABASE_DB_PASSWORD`, stale anon keys), and confirm every consumed key appears exactly once. _Requirements: 2.1, 2.3_
- [x] 1.2 Move secrets out of tracked content: untrack `.env` if git tracks it, keep real SMTP/Supabase/VAPID/admin values only in the local `.env`, make `.env.example` placeholder-only while mirroring every consumed key (including `ADMIN_*`, `VAPID_*`, both Supabase pairs), and add a short credential-rotation note to the setup docs. _Requirements: 2.2, 5.1_
- [x] 1.3 Confirm `config('app.admin')` resolves for `AdminSeeder` (env names match `config/app.php`'s `admin` block) and record the values local seeding will use. _Requirements: 1.1_

## 2. Local database seeding and verification

- [x] 2.1 Extend `database/seeders/DatabaseSeeder.php` to call `AdminSeeder`, `DemoSeeder`, and `DemoCredentialsSeeder` in a dependency-safe order. Do not call `BasketballDemoSeeder` this pass (deferred by user decision); leave the class intact for a one-line re-enable later. _Requirements: 1.1, 1.2_
- [x] 2.2 Run `php artisan db:fresh-all --seed` locally (output captured to a log file because the foreground terminal is unreliable), then verify: `migrate:status` shows no pending/failed migrations; `users` contains the admin and the `demo.*@sportbridge.test` credential accounts; football demo rows exist (players, teams, jobs, feed); basketball tables remain present with no bulk demo rows this pass; `football_connect_admin` record tables exist. _Requirements: 1.1, 1.2, 1.3, 1.4_
- [x] 2.3 Prove authentication works for the admin and one demo account per role through the login route (or an artisan-based credential check when HTTP tooling is unavailable), capturing each result. _Requirements: 1.2_
- [-]* 2.4 Deferred basketball enablement: when the user says basketball is live again, add `BasketballDemoSeeder` back to `DatabaseSeeder` (and keep `DemoCredentialsSeeder`'s basketball accounts), re-run `db:fresh-all --seed`, and verify basketball rows and logins the same way. Not part of this pass. _Requirements: 1.2_

## 3. Supabase SQL audit and runbook

- [x] 3.1 Resolve the dangling references: reconstruct `fix-public-badge-relationships.sql`, `trust-safety-upgrade.sql`, `patch-missing-columns.sql`, `seed-local-demo-accounts.sql`, and `seed.sql` from the behavior the README describes, or rewrite every reference to point at files that exist. _Requirements: 3.2_
- [x] 3.2 Walk every statement in `supabase/schema.sql`, `supabase/migrations/*.sql`, and the topical fix/patch files (`fix-profiles-rls.sql`, `patch-player-search-permissions.sql`, `fix-members-directory.sql`, `fix-feed-media.sql`, `fix-availability-constraint.sql`, `groups-schema.sql`, `sport-education-schema.sql`, `ofa-courses-seed.sql`, `welcome-message-trigger.sql`, `cleanup-unused-tables.sql`, `STEP1-cleanup.sql`, `COMPLETE-SETUP.sql`) against run order, fixing unresolved table/column/function/policy references and guarding rerunnable claims (drop-if-exists, `on conflict`, `if exists`). _Requirements: 3.3, 3.4_
- [x] 3.3 Audit `supabase/demo/*.sql` step order (step1–step6) plus `create-female-demo-accounts.sql`, `setup-new-demo-profiles.sql`, `fix-demo-passwords.sql`, `fix-login-now.sql`, `disable-email-confirm.sql`, `delete-old-demo-accounts.sql`, `FINAL-seed-60-users.sql`: every referenced email/id/column must be created by an earlier step, and step6's verification queries must be achievable. _Requirements: 3.3, 3.5_
- [x] 3.4 Write `supabase/RUNBOOK.md` with the exact ordered SQL list for a fresh project and the additional ordered list for an existing project, including the demo sequence and the first-admin promotion snippet. _Requirements: 3.1, 3.2_

## 4. Laravel backend audit and fixes

- [x] 4.1 Review `bootstrap/`, `config/`, `routes/`, and middleware wiring: every route middleware alias (`role`, `status`, guest redirect, locale, sport, security headers) must be registered, route model bindings must resolve, and scheduled/console entries must reference existing command signatures. _Requirements: 4.1_
- [x] 4.2 Review `app/Models/**` (including `Basketball/*` and `Admin/*`), `app/Services/*`, `app/Jobs/*`, `app/Events/*`, `app/Notifications/*`, and `app/Imports/*`: connection names must match the physical database layout, no query may join or foreign-key across physical databases, notification channels/jobs must resolve to existing tables and drivers, and every referenced relation/column must exist in the migrated schemas. _Requirements: 1.3, 4.1_
- [x] 4.3 Review `app/Http/Controllers/**`, `app/Http/Requests/**`, and `app/Policies/**`: referenced policies must exist and be discoverable, request rules must reference present validation syntax, and controller calls must match model/service signatures. _Requirements: 4.1_
- [x] 4.4 Read the root-level failure snapshots (`phpunit_err.txt`, `phpunit_final.txt`, `phpunit_out.txt`, `phpunit_out2.txt`, `phpunit_output.txt`, `test_audit.txt`, `test_ci.txt`, `test_final.txt`, `test_final2.txt`, `test_final3.txt`, `test_out.txt`, `test_pre.txt`, `test_single.txt`, `test2.txt`), triage every recorded failure as code-caused or environment-caused, and fix each code-caused defect. _Requirements: 4.5_
- [x] 4.5 After fixes, run the full Laravel test suite once in single-run mode (no watchers) with output captured to a file, fix anything still failing due to audited defects, and record the final pass/fail summary. _Requirements: 4.3_

## 5. Frontend audit and fixes

- [x] 5.1 Review every `frontend/src/*.jsx` page/form component and `frontend/src/lib/*.js` module (including `SportEducationPage.jsx`, `supabase.js`, `i18n.js`, `uploadGuards.js`, `verificationId.js`, `features.js`, `notify.js`): imports must resolve to existing exports, no undefined variables or dead handlers, form validation rules must be coherent, and every `import.meta.env` key must be declared in `frontend/.env.example`. _Requirements: 4.2_
- [x] 5.2 Review `frontend/public/sw.js`, `frontend/public/manifest.json`, `api/notify.js`, `resources/js/modules/push-subscribe.js`, Vercel/notify endpoint wiring, and the two password-fix scripts: push/VAPID flow must match the Laravel push subscription API, no browser-reachable code may use a service-role key, and deployed endpoint paths must match frontend calls. _Requirements: 4.2_
- [x] 5.3 After fixes, run the frontend production build (`npm run build` inside `frontend/`) once with output captured, and resolve any build errors. _Requirements: 4.4_

## 6. Documentation and workspace hygiene

- [x] 6.1 Update the setup/README notes with the verified local workflow: XAMPP MySQL prerequisite, `php artisan db:fresh-all --seed`, `php artisan serve` on `http://localhost:8000` matching `APP_URL`, the Apache `public/index.php` alternative, and the Supabase runbook pointer. _Requirements: 5.1_
- [x] 6.2 Delete audit scratch outputs (`kiro_check.ps1` if recreated, root-level `phpunit_*.txt`, `test_*.txt`, `test2.txt`) after their findings are consumed or recorded, preserving all user-authored documents and assets. _Requirements: 6.1_
- [ ]* 6.3 Optionally document (not execute) the git history purge steps for the previously committed secrets, since rotation happens outside the repo. _Requirements: 2.2_

## 7. Security system review and hardening

- [x] 7.1 Perform the security review across auth/session config, registration and verification flows, role/status middleware enforcement, upload validation and bucket boundaries, notification/push endpoints, API token issuance, security headers/CSP, rate limiting on sensitive routes, `.env` secret handling, and Supabase RLS files; record findings with severity and file references. _Requirements: 7.1_
- [x] 7.2 Apply safe, locally verifiable hardening fixes with minimal diffs (enforce the notify endpoint shared secret with the frontend sending the header, throttle login/report/auth-sensitive routes, complete `SecurityHeaders` output) while keeping tests and the frontend build green. _Requirements: 7.2_
- [x] 7.3 Write root-level `SECURITY-NOTES.md` listing remaining operator actions — credential rotation for exposed secrets, production HTTPS/session-cookie flags, stricter CSP, Supabase RLS audit steps, git-history purge guidance — with priorities. _Requirements: 7.3_

- [x] 5.4 Remove every Netlify artifact and standardize deployment on Vercel only: grep the whole repo for Netlify references (docs, scripts, function headers such as `api/notify.js`, `supabase/README.md`, `DEPLOYMENT.md`, frontend docs) and delete or rewrite them to Vercel-only wording; confirm the root and `frontend/vercel.json` remain the single deployment configuration and that no file instructs a Netlify deploy. Document that deleting any live Netlify project is an operator action outside the repo. _Requirements: 5.2_

## Notes

- Verification commands (migrate:status, db:fresh-all --seed, phpunit single-run, npm run build, MySQL checks) must be executed in background terminals or with output redirected to files, then read from those files.
- Everything runs on the local XAMPP machine: when implementation finishes, stop after local verification — do not push, deploy, or commit to any remote.
- Basketball bulk demo seeding stays deferred this pass (optional task 2.4 captures the later re-enable).
- The optional task 6.3 is documentation-only; credential rotation and any git-history purge happen outside this repository.
- No schema redesigns, refactors beyond minimal fixes, or changes to the football/basketball/admin database split are in scope.
