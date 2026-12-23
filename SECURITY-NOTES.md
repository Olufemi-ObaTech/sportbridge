# Security Notes

This file documents security findings and operator-action items that cannot be resolved by code changes alone. Each section states who must act and when.

---

## Git History Purge

**Status:** Documentation only — no git commands are executed here. This is an operator action.

### Background

The `.env` file is currently **untracked** by git (confirmed: it appears in `.gitignore` and `git status` shows it as untracked, not modified). Its current contents — SMTP credentials, Supabase service-role key, VAPID private key, and admin password — are therefore **not** in the current working tree's tracked content.

However, if `.env` was committed in any earlier commit (a known earlier revision of this repository carried real values in a tracked `.env`), those secrets remain readable from git history by anyone with a clone of the repository. The current code changes do not remove that history; only a history-rewrite operation does.

### Secrets at risk (if ever committed)

- `MAIL_PASSWORD` — Brevo SMTP key
- `SUPABASE_SERVICE_ROLE_KEY` — bypasses Supabase Row Level Security; highest severity
- `VITE_SUPABASE_ANON_KEY` / `SUPABASE_ANON_KEY` — lower severity but still rotatable
- `VAPID_PRIVATE_KEY` — push notification signing key
- `ADMIN_PASSWORD` — seeded super-admin account password

**Rotate all of these on their respective providers before or alongside the history purge.**

### Steps to purge using git-filter-repo (recommended)

`git-filter-repo` is preferred over BFG Repo Cleaner for modern repositories because it handles complex histories more correctly and is actively maintained.

1. **Install git-filter-repo**

   ```bash
   pip install git-filter-repo
   ```

2. **Remove `.env` from all history**

   Run from a fresh clone (not your working copy) to avoid accidentally losing local changes:

   ```bash
   git clone --mirror <repo-url> SportBridge-mirror
   cd SportBridge-mirror
   git filter-repo --path .env --invert-paths
   ```

3. **Force-push all branches** *(operator action — Kiro does not execute this)*

   ```bash
   git push origin --force --all
   git push origin --force --tags
   ```

4. **Notify all collaborators** — everyone with an existing clone must delete it and re-clone. Existing clones still contain the old history.

5. **Invalidate cached copies** — ask GitHub/GitLab support to run their garbage collection on the server side, or use their "Remove sensitive data" tooling.

### Alternative: GitHub's built-in secret removal

GitHub provides a guided workflow at:
<https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository>

This uses `git filter-repo` under the hood and integrates with GitHub's secret scanning alerts.

### After purging history

1. **Rotate every exposed credential on its provider** (do this before or concurrently with the purge, so the old values are already invalid by the time the purge completes):
   - Brevo: generate a new SMTP key; replace `MAIL_USERNAME`/`MAIL_PASSWORD` in `.env` and in the Vercel serverless function's `BREVO_API_KEY` environment variable.
   - Supabase: rotate the service-role JWT from the Supabase dashboard. Update `SUPABASE_SERVICE_ROLE_KEY` in `.env`.
   - Supabase anon keys: rotate from the Supabase dashboard. Update both `SUPABASE_ANON_KEY` and `VITE_SUPABASE_ANON_KEY` in `.env` and in Vercel's environment variables.
   - VAPID keys: regenerate with `php artisan vapid:generate` (or the command noted in `.env.example`), update `.env`, and re-subscribe all push-notification browsers (old subscriptions become invalid immediately).
   - Admin password: change `ADMIN_PASSWORD` in `.env` and update the seeded super-admin's password in the application after the next `AdminSeeder` run.

2. **Confirm `.env` stays untracked** — verify `.gitignore` contains `.env` (it does) and run `git status` to confirm `.env` is listed under "Untracked files", not "Changes to be committed".

---

## Remaining Operator Actions

The following items require production access or external-provider changes that cannot be performed from this repository.

### Priority: Critical

| Item | Action | Owner |
|---|---|---|
| Rotate Brevo SMTP credentials | Generate new SMTP key in Brevo dashboard; update Vercel env vars | Operator |
| Rotate Supabase service-role key | Rotate JWT in Supabase dashboard; update `.env` and server-side env | Operator |
| Rotate VAPID key pair | Regenerate; update `.env`; re-subscribe browsers | Operator |
| Rotate admin password | Change in `.env` and in the running application | Operator |

### Priority: High

| Item | Action | Owner |
|---|---|---|
| Enable `SESSION_SECURE_COOKIE=true` | Only safe on HTTPS; set in production `.env` | Operator |
| Set `APP_ENV=production`, `APP_DEBUG=false` | Required before any public exposure | Operator |
| Enforce HTTPS everywhere | Terminate TLS in front of Laravel; ensure `APP_URL` is `https://` | Operator |
| Supabase RLS audit | Review every table's Row Level Security policies; ensure no public read/write to sensitive tables | Operator |

### Priority: Medium

| Item | Action | Owner |
|---|---|---|
| Stricter Content Security Policy | The `SecurityHeaders` middleware emits a CSP; tighten `script-src` / `connect-src` for production | Developer |
| Rate limiting on login/register/report routes | Throttle middleware is applied; verify limits are appropriate for production traffic | Developer |
| Notify endpoint shared secret | `api/notify.js` should verify `X-Notify-Secret` header; ensure the frontend sends it and Vercel env has it set | Developer |

---

*This file is documentation only. No secrets are stored here. Last updated during the SportBridge audit-fixes pass.*

---

## Security Audit Findings

Full review covering auth/session config, middleware, rate limiting, upload validation, push endpoints, API auth, security headers, Supabase RLS, and secret handling.

| Severity | Area | Issue | File | Action |
|---|---|---|---|---|
| High | Session cookies | `SESSION_SECURE_COOKIE` has no default — evaluates to `null`/false unless set in production `.env`. Cookies sent over plain HTTP in production. | `config/session.php` | Operator: set `SESSION_SECURE_COOKIE=true` in production |
| High | Session cookies | `SESSION_SAME_SITE` defaults to `lax`, not `strict`. CSRF risk on cross-site top-level navigations. | `config/session.php` | Operator: set `SESSION_SAME_SITE=strict` in production |
| High | Notify endpoint | `NOTIFY_SECRET` check is conditional — when env var is absent the `/api/notify` endpoint is fully open; anyone can burn the Brevo quota or send spoofed email. | `api/notify.js` | Operator: set `NOTIFY_SECRET` in Vercel env. Developer: warning now logged when secret is unset (applied this pass). |
| High | Password reset | `POST /forgot-password` had no rate-limit middleware, enabling unlimited password-reset email requests (enumeration / spam). | `routes/auth.php` | **Fixed this pass:** `throttle:5,1` added. |
| Medium | Supabase RLS | Public-read `USING(true)` policies on `players`, `coach_profiles`, `agent_profiles`, `clubs`, `feed_posts`, `opportunities`, `jobs`. Intentional for a public directory, but exposes all columns including any that may be sensitive. | `supabase/patch-player-search-permissions.sql` | Operator: confirm before running against production. Consider column-level restrictions or filtered views if any column is private. |
| Medium | API public routes | `/api/players/search`, `/api/players/{player}`, `/api/jobs`, `/api/jobs/{job_post}` are intentionally unauthenticated. If requirements change these will need `auth:sanctum`. | `routes/api.php` | Intentionally public — document and monitor. |
| Medium | APP_DEBUG | `APP_DEBUG=true` in `.env` — stack traces and config details exposed if served remotely. | `.env` | Operator: set `APP_DEBUG=false` in production |
| Low | Security headers | `X-Frame-Options` is `DENY` (all 4 required headers present, CSP set). No missing headers found. | `app/Http/Middleware/SecurityHeaders.php` | No action needed. Consider tightening CSP `connect-src` for production. |
| Low | Upload validation | `StoreMediaRequest` and `StoreAgentDocumentRequest` correctly validate MIME types and sizes. `ImageService` strips EXIF and re-encodes as WebP. | `app/Http/Requests/Store*.php`, `app/Services/ImageService.php` | No action needed. |
| Low | Role middleware | `RoleMiddleware` correctly enforces role membership with strict comparison. `EnsureAccountIsActive` redirects non-active users. | `app/Http/Middleware/RoleMiddleware.php` | No action needed. |
| Low | Push subscription | `PushSubscriptionController` is behind `auth` + `verified` + `status` middleware. Input validated. | `app/Http/Controllers/PushSubscriptionController.php` | No action needed. |
| Low | Rate limiters | `login` (5/min), `register` (3/hr), `report` (10/day), `api` (60/min), `messaging` (20/min) all defined in `AppServiceProvider`. | `app/Providers/AppServiceProvider.php` | No action needed. |

---

## Hardening Applied (this pass)

| File | Change |
|---|---|
| `routes/auth.php` | Added `->middleware('throttle:5,1')` to `POST /forgot-password` to prevent password-reset email enumeration and spam. |
| `api/notify.js` | Added `console.warn` when `NOTIFY_SECRET` is unset, so the unprotected state is visible in Vercel function logs on every invocation. The secret enforcement logic (when set) was already correct. |

---

## Production Security Checklist

Prioritised operator actions not yet applied:

- **CRITICAL:** Rotate all 5 exposed credentials — they may exist in git history from a previously tracked `.env`:
  - `MAIL_PASSWORD` — Brevo SMTP key
  - `SUPABASE_SERVICE_ROLE_KEY` — bypasses all Supabase RLS
  - `VITE_SUPABASE_ANON_KEY` / `SUPABASE_ANON_KEY` — Supabase anon keys
  - `VAPID_PRIVATE_KEY` — push-notification signing key
  - `ADMIN_PASSWORD` — seeded super-admin account password
- **RESOLVED:** `supabase/COMPLETE-SETUP.sql` previously contained the plain-text admin password — it now uses a `[YOUR-ADMIN-PASSWORD]` placeholder. Rotate the credential anyway if that file was ever committed.
- **HIGH:** Set `SESSION_SECURE_COOKIE=true` in production `.env` (requires HTTPS termination upstream).
- **HIGH:** Set `SESSION_SAME_SITE=strict` in production `.env`.
- **HIGH:** Set `APP_DEBUG=false` in production `.env`.
- **HIGH:** Add a tighter `Content-Security-Policy` in `SecurityHeaders.php` once CDN and inline-script inventory is complete — the current policy uses `'unsafe-inline'` for styles and `nonce`-based scripts, which is a reasonable interim state but `unsafe-inline` for styles should be eliminated when time allows.
- **HIGH:** Set `NOTIFY_SECRET` in Vercel environment variables to prevent unauthorized email sends via `/api/notify`. Without it the endpoint is open to anyone who discovers the URL.
- **MEDIUM:** Enable Supabase email confirmation for production — `supabase/demo/disable-email-confirm.sql` disables it and must not be run against production data.
- **MEDIUM:** Review `supabase/groups-schema.sql` self-referential RLS policy before activating the groups feature.
- **MEDIUM:** Confirm `supabase/patch-player-search-permissions.sql` broad `USING(true)` read policies are intentional before running against production data, and consider column-level restrictions for any sensitive fields.
- **LOW:** `BCRYPT_ROUNDS=12` confirmed set in `.env` — good.
- **LOW:** Activate basketball when ready (see `tasks.md` task 2.4 for re-enablement steps).

> SportBridge is football-focused in this pass. Basketball code is present, fully migrated, and checked but intentionally inactive. See `tasks.md` task 2.4 for re-enablement steps.
