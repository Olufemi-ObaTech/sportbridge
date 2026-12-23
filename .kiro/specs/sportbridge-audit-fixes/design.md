# Design Document

## Overview

This design turns the audit findings into a bounded fix plan for SportBridge's dual-backend repository: a Laravel/MySQL app under XAMPP and a Supabase/Postgres backend for the React frontend. The verified starting point is that local MySQL is healthy (`football_connect`, `football_connect_basketball`, ` football_connect_admin` all exist; all 72 migrations are recorded as run; every expected table is present). The defects to fix are configuration, seeding, documentation, and code-level correctness issues identified during audit, plus whatever additional defects the full file-by-file review surfaces.

## Key Decisions

1. **Seed locally with the seeders that already exist — football scope only for now.** `AdminSeeder` (idempotent `updateOrCreate` driven by `config('app.admin')`, which exists in `config/app.php`), `DemoSeeder`, and `DemoCredentialsSeeder` are present and correct-looking. The only structural change needed is that `DatabaseSeeder` currently calls only `AdminSeeder`, so demo data and predictable login accounts are never produced by the standard `db:seed` path. Extend `DatabaseSeeder` to add `DemoSeeder` and `DemoCredentialsSeeder` now; `BasketballDemoSeeder` exists and stays compilable but is deliberately not called in this pass per the user's "no basketball for now, but soon" instruction — re-enabling it later is a one-line change plus a re-seed.
2. **Never use plain `migrate:fresh`.** It drops only the default connection's tables, which breaks the basketball split on the next run. `db:fresh-all` already exists and handles all three connections; the local verification workflow uses it with `--seed`.
3. **Treat `.env` as untracked local state.** Deduplicate the colliding `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` pairs, keep real secrets only in the local `.env`, ensure `.env.example` carries placeholders, and stop tracking `.env` if it is currently tracked. Rotation of the exposed SMTP, Supabase service-role, VAPID, and admin credentials is documented as an operator action because it happens on the providers' side.
4. **Make the Supabase SQL runbook a file, not prose.** `supabase/README.md` references five SQL files that do not exist on disk (`fix-public-badge-relationships.sql`, `trust-safety-upgrade.sql`, `patch-missing-columns.sql`, `seed-local-demo-accounts.sql`, `seed.sql`). Either reconstruct them from the README's described behavior or rewrite the references to the files that exist; the ordered execution list lands in `supabase/RUNBOOK.md`.
5. **Minimal-diff fixing only.** Each code defect gets the smallest change that restores runtime behavior; no refactors, no schema redesigns, no changes to the football/basketball/admin database split.
6. **No property-based testing.** The behaviors under fix are configuration loading, SQL script correctness, seeding side effects, and CRUD/auth flows. These are example-, edge-case-, and integration-shaped, so verification uses the existing PHPUnit feature suite, targeted SQL smoke checks, and the frontend production build.

## Bug Details

- Local login is impossible: all application tables are empty; `users` has zero rows because seeding never ran locally.
- `.env` defines `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` twice; the final (placeholder) pair overrides the real values for any tooling that reads the file linearly.
- `.env` (tracked) contains live secrets: Brevo SMTP password, Supabase service-role key, VAPID private key, admin password.
- `supabase/README.md` documents upgrade SQL files that are absent from disk: `fix-public-badge-relationships.sql`, `trust-safety-upgrade.sql`, `patch-missing-columns.sql`, `seed-local-demo-accounts.sql`, `seed.sql`; `SUPABASE_DB_PASSWORD` is a placeholder.
- `DatabaseSeeder` calls only `AdminSeeder`, so the standard seed path never produces demo or role-credential accounts.
- Full code review of Laravel backend and React frontend is outstanding, and prior failure snapshots (`phpunit_*.txt`, `test_*.txt`) at the repo root have not been triaged into fixes.

## Expected Behavior

- `php artisan db:fresh-all --seed` yields a super-admin and eight predictable role accounts that can authenticate; `migrate:status` reports no pending or failed migrations.
- `.env` has unique keys and no live secrets in tracked files; `.env.example` carries placeholders for every consumed key.
- A single ordered runbook lists every SQL file to run for fresh and existing Supabase projects, and every referenced file exists.
- The Laravel suite passes for all code-caused failures, and the frontend production build succeeds.

## Hypothesized Root Cause

- Seeding omission: `DatabaseSeeder` was never extended past its Laravel default content, and local setup instructions never included the seed step.
- Configuration drift: repeated edits appended duplicate Supabase keys rather than editing the existing ones, and real credentials were pasted into the tracked `.env` for convenience.
- Documentation drift: SQL files referenced by the README were removed or never committed during repository reorganization, leaving the documented upgrade path dangling.
- Code-level defects: pending confirmation by the file-by-file review; the root-cause hypothesis for each is captured at fix time in the task notes.

## Fix Implementation

- Environment: deduplicate `.env` keys, keep real values only locally, ensure `.env` is untracked, and align `.env.example`.
- Seeding: extend `DatabaseSeeder` to call `AdminSeeder`, `DemoSeeder`, `DemoCredentialsSeeder` (basketball bulk seeding deferred); verify through `db:fresh-all --seed` plus row-count and login checks.
- SQL: restore or de-reference the missing files, patch statements whose references do not resolve in runbook order, and write `supabase/RUNBOOK.md` with the fresh and existing-project sequences.
- Code: apply minimal diffs per audited defect in the Laravel backend and React frontend, then rerun the PHPUnit suite and the frontend build.
- Hygiene: delete audit scratch outputs (`kiro_check.ps1` remnants, `phpunit_*.txt`, `test_*.txt`) after their contents are consumed.
- Delivery boundary: all fixes and all verification (suite, seeding, build) run on the local XAMPP machine; nothing is pushed or deployed in this pass.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    FE[React frontend - frontend/src]
    SW[Service worker + Web Push]
  end
  subgraph Laravel[XAMPP: php artisan serve :8000]
    RT[routes web/api/auth]
    MW[middleware aliases: role, status, guest, locale, sport]
    CT[controllers/services/policies]
  end
  subgraph MySQL
    FB[(football_connect - default)]
    BB[(football_connect_basketball)]
    AD[(football_connect_admin)]
  end
  subgraph Supabase[Postgres project]
    SC[schema.sql + migrations + fixes]
    RL[RLS policies]
  end
  FE -->|anon key| Supabase
  SW -->|push subscription| Laravel
  FE --> Laravel
  RT --> MW --> CT
  CT --> FB
  CT -->|mysql_basketball models| BB
  CMD[admin:sync-user-records] --> AD
```

Cross-database rules that the fixes must preserve: basketball models write only to `mysql_basketball`; academies, feed posts, conversations/messages, and users stay in the default database; `football_user_records` / `basketball_user_records` are admin-database snapshots rebuilt by the sync command.

## Components and Interfaces

### Environment configuration

- `.env`: single occurrence of each key; one production `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` pair; unused or placeholder Supabase keys (`SUPABASE_DB_PASSWORD` if unused, stale anon keys) removed or clearly placeholder-marked.
- `.env.example`: mirrors every key the app and frontend read, with placeholder values only, including `ADMIN_*`, `VAPID_*`, and both Supabase pairs used by `frontend/`.
- `frontend/src/lib/supabase.js` keeps its hardcoded production fallback but only as a fallback; the env guard already prefers a matching project ref.

### Seeding pipeline

- `DatabaseSeeder` calls, in order: `AdminSeeder`, `DemoSeeder`, `DemoCredentialsSeeder`.
- `BasketballDemoSeeder` is deferred this pass (user decision, basketball "soon"): it is not invoked, and no bulk basketball rows are created. `DemoCredentialsSeeder` creates four basketball credential accounts against already-migrated basketball tables; those rows are inert without rosters and are acceptable to create, but if the user prefers zero basketball rows, gate that seeder's four basketball methods behind the same deferred flag and reintroduce them with `BasketballDemoSeeder`.
- Local bootstrap command: `php artisan db:fresh-all --seed` (drops tables on all three connections, re-runs migrations, then seeds). Documented alongside `php artisan serve` in the setup notes.

### Supabase SQL corpus

- `supabase/schema.sql` remains the fresh-project base.
- Existing-project upgrades apply in file order: badge/relationship fixes, trust/safety upgrade, `migrations/20261027000000_sports_analyst_support.sql`, `migrations/20261218000000_split_anon_rls_admin_policies.sql`, `migrations/20261219000000_security_events.sql`, then topical patches (`fix-profiles-rls.sql`, `patch-player-search-permissions.sql`, `fix-members-directory.sql`, `fix-feed-media.sql`, `fix-availability-constraint.sql`, `groups-schema.sql`, `sport-education-schema.sql`, `ofa-courses-seed.sql`, `welcome-message-trigger.sql`).
- Demo seeding uses `supabase/demo/step1-prepare.sql` through `step6-verify-all.sql`, plus the fix/create/delete demo scripts where applicable.
- `supabase/RUNBOOK.md` records both sequences verbatim with file paths, so "the SQL you need to run" is a single authoritative artifact.

### Laravel backend

- Audit surface: `bootstrap/`, `config/`, `routes/`, `app/Http/Middleware`, `app/Http/Controllers/**`, `app/Http/Requests/**`, `app/Models/**` (including `Basketball/*` and `Admin/*`), `app/Policies`, `app/Services`, `app/Jobs`, `app/Events`, `app/Notifications`, `app/Imports`, `app/Console/Commands`.
- Checks applied per file: referenced symbols exist; middleware aliases used by routes are registered in `bootstrap/app.php`; policies referenced by controllers exist and are discoverable; models use the correct connection; no query joins or foreign-keys across physical databases; notification channels/jobs resolve to existing tables and drivers; console command signatures referenced by docs exist.
- Prior failure snapshots at the repo root (`phpunit_*.txt`, `test_*.txt`) are read as evidence: every code-caused failure is fixed; environment-only failures are documented with their cause.

### React frontend and edge glue

- Audit surface: `frontend/src/**`, `frontend/public/sw.js`, `frontend/public/manifest.json`, `api/notify.js`, `resources/js/modules/**`, both `package.json` manifests, `frontend/fix-demo-passwords.js`, `frontend/fix-passwords-via-api.js`.
- Checks applied per file: imports resolve to existing exports; no browser-reachable code uses a service-role key; push/VAPID wiring matches the Laravel push subscription API; forms validate with defined rules; env reads are declared in `.env.example`; Vercel/notify endpoints match frontend calls.
- `SportEducationPage.jsx` and its sibling pages are reviewed for missing imports (`./lib/i18n.js`, `./lib/uploadGuards.js` helpers), undefined state, and dead handlers.

### Security review and hardening

- Audit surface: auth/session config (`config/auth.php`, `config/session.php`), registration and verification controllers/requests, `RoleMiddleware`/`CheckUserStatus`/`EnsureAccountIsActive`/`SecurityHeaders`, upload request validators plus `uploadGuards.js`, notification and push-subscription endpoints, `routes/api.php` token issuance, `api/notify.js` shared-secret enforcement, and Supabase RLS policy files under `supabase/`.
- Local-fixable gaps get minimal diffs (mandatory `NOTIFY_SECRET` check once the frontend sends the header, throttle login/report endpoints, complete header set in `SecurityHeaders`). Operator-action gaps land in `SECURITY-NOTES.md` with priorities; rotation and history purge happen outside the repo.

## Data Models

- No schema changes are planned. All Laravel tables and columns referenced by models/seeders are expected to resolve against the three MySQL databases; where the audit finds a referenced-but-missing column, the fix is either a narrowly scoped migration or a code correction to the intended existing column, chosen case by case with a recorded rationale.
- Supabase objects referenced by later SQL (badge views, verification helper functions, security-events inbox, groups, sport-education tables, OFA course seed rows) must be defined by the file that precedes them in the runbook; ordering fixes are preferred over statement rewrites.

## Error Handling

- SQL runbook scripts keep their transactional style: an error rolls the script back; fixes address the root cause rather than swallowing errors.
- Laravel fixes preserve existing exception rendering; no broad try/catch additions.
- Seeding remains idempotent where it already is (`AdminSeeder`) and is ordered so later seeders can rely on earlier ones (admin before demo credentials before bulk demo data if dependencies require).
- Terminal/tool flakiness encountered during the audit (foreground PowerShell returning empty output, hung long commands) is worked around by writing command output to log files and reading them, and by running verification commands in background terminals; task steps include this capture step so results are provable.

## Testing Strategy

- **Laravel suite:** run the full PHPUnit suite once after backend fixes (single-run mode, no watchers) and record the pass/fail summary; every failure traced to an audited defect must pass on the rerun.
- **Seeding verification:** after `db:fresh-all --seed`, assert via MySQL queries that `users` contains the admin plus the `demo.*@sportbridge.test` credential accounts, that football demo rows exist (players, teams, jobs, feed), that basketball tables remain present but hold no bulk demo rows this pass, and `migrate:status` reports no pending/failed migrations.
- **Login verification:** authenticate the admin and one demo account per role through the login route (or an equivalent artisan check when HTTP tooling is unavailable) to prove credentials work.
- **SQL audit verification:** dependency walkthrough of every `supabase/*.sql` file against the runbook order, with each unresolved reference fixed; rerunnable claims re-checked statement by statement.
- **Frontend verification:** production build (`npm run build` in `frontend/`) completes without errors after fixes.
- Property-based testing is intentionally omitted: the fixed behaviors are configuration, SQL scripting, seeding side effects, and CRUD/auth flows, which example, edge-case, and integration tests cover directly.

## Glossary

- **Runbook** — `supabase/RUNBOOK.md`, the authoritative ordered SQL execution list.
- **db:fresh-all** — the existing console command that drops tables on all three MySQL connections before migrating.
- **Snapshot outputs** — root-level `phpunit_*.txt` and `test_*.txt` files recording earlier test runs.

## Requirements Coverage

- Requirement 1 (usable local database): Seeding pipeline decisions, `db:fresh-all --seed` workflow, seeding and login verification steps.
- Requirement 2 (clean environment): Environment configuration component, secret-handling decisions, rotation documentation.
- Requirement 3 (complete ordered SQL): Supabase SQL corpus component, runbook artifact, missing-file restoration decision, dependency and rerunnability testing.
- Requirement 4 (code defects fixed): Laravel backend and React frontend audit surfaces, prior-snapshot triage, suite and build verification.
- Requirement 5 (unambiguous serving): documented `php artisan serve` workflow matching `APP_URL`, with the Apache `public/index.php` alternative and prerequisites.
- Requirement 6 (workspace hygiene): deletion of audit scratch outputs only, preserving all user-authored content.
- Requirement 5 (unambiguous serving and Vercel-only deployment): documented `php artisan serve` workflow matching `APP_URL`, the Apache `public/index.php` alternative, prerequisites, and the Netlify-to-Vercel-only cleanup across configuration and documentation.
- Requirement 7 (security review): security audit surface, locally applied hardening fixes, and the `SECURITY-NOTES.md` operator-action artifact.
