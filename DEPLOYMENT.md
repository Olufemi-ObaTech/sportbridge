# SportBridge deployment

## Production architecture

| Service | Role |
|---|---|
| **GitHub** — `Olufemi-ObaTech/sportbridge`, branch `main` | Source of truth. Every push triggers CI (PHP tests + React lint/build). |
| **Vercel** — project `sportbridge` | Hosts the compiled React/Vite SPA from `frontend/dist` and serves the `api/notify.js` serverless function. Builds on every push to `main`. |
| **Supabase** — project `qnueqhlxmtkvecppygrk` | Postgres database, Auth, RLS, and Storage. |
| **XAMPP MySQL** (local only) | Three local databases: `football_connect`, `football_connect_basketball`, `football_connect_admin`. Used by the legacy Laravel app during development. |

The React frontend in `frontend/` is the production app. The Laravel/PHP application is retained for local development only and is **not** deployed via Vercel.

> **Deployment is Vercel-only.** All previous Netlify configuration has been removed from this repository. The single deployment target is Vercel. To delete any previously-created Netlify project, go to your Netlify dashboard — that is an operator action outside this repository.

---

## Step 1 — Supabase

1. Open **[https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk](https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk)**.
2. Go to **SQL Editor → New query**. Paste the entire contents of `supabase/schema.sql` and click **Run**. This is idempotent — safe to re-run.
3. Go to **Project Settings → API**. Copy:
   - **Project URL** — `https://qnueqhlxmtkvecppygrk.supabase.co` (already set in the codebase)
   - **anon / public key** — the `eyJ...` token labelled *anon* or *publishable*. **Do not copy the service_role key.**
4. Go to **Authentication → URL Configuration**:
   - Set **Site URL** to `https://sportbridge.online`
   - Add to **Redirect URLs**:
     ```
     https://sportbridge.online/**
     http://localhost:5173/**
     ```
5. Go to **Storage** and confirm three buckets exist: `public-media`, `private-media`, `private-documents`. If not, the schema.sql run in step 2 creates them automatically.

---

## Step 2 — Vercel environment variables

In **Vercel → Project → Settings → Environment Variables**, create the following:

| Variable | Value | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | `https://qnueqhlxmtkvecppygrk.supabase.co` | Embedded in the browser bundle at build time |
| `VITE_SUPABASE_ANON_KEY` | `eyJ...` (anon key from Supabase) | Embedded in the browser bundle — use the anon key only |
| `BREVO_API_KEY` | `xkeysib-...` | Used by the `api/notify.js` serverless function (server-side only) |
| `MAIL_FROM_EMAIL` | `noreply@sportbridge.online` | Sender address for transactional emails |
| `MAIL_FROM_NAME` | `SportBridge` | Sender display name |
| `SITE_URL` | `https://sportbridge.online` | Used to build links in email templates |
| `NOTIFY_SECRET` | `<random secret>` | Optional shared secret; set matching `VITE_NOTIFY_SECRET` in frontend env |

After saving, **trigger a redeploy** (Deployments → Redeploy). Verify:
- The site loads at your Vercel URL and shows the SportBridge home page.
- `POST https://<your-site>.vercel.app/api/notify` returns `{"error":"Missing required fields: type, to."}` (400) when called without a body — this confirms the function is live.

---

## Step 3 — GitHub Actions secrets (for CI)

In **GitHub → repo Settings → Secrets and variables → Actions → New repository secret**:

| Secret name | Value |
|---|---|
| `VITE_SUPABASE_ANON_KEY` | `eyJ...` (anon key from Supabase) |

The workflow uses this secret for the frontend build step. The Vercel deployment is handled by Vercel's GitHub integration (see Step 4).

---

## Step 4 — Link Vercel to GitHub

1. In **Vercel → New Project**, import `Olufemi-ObaTech/sportbridge` from GitHub.
2. Set **Root Directory** to `frontend`.
3. Framework preset: **Vite**.
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add all environment variables from Step 2.

Every push to `main` on GitHub now triggers:
- **GitHub Actions CI** — runs PHP tests + Pint + React lint + React build
- **Vercel** — deploys the new frontend and serverless functions to production

---

## Step 5 — Custom domain (`sportbridge.online`)

Add `sportbridge.online` and `www.sportbridge.online` in **Vercel → Project → Settings → Domains**.

At your domain registrar:
1. Copy the exact DNS records shown by Vercel after adding the domains.
2. Add the records in the registrar's DNS settings. Preserve unrelated records such as email MX/TXT records.
3. Wait for DNS propagation, then confirm Vercel reports the domain as verified and provisions a TLS certificate.
4. In **Supabase → Auth → URL Configuration**, update the Site URL to `https://sportbridge.online` and allow both production hostnames as redirect URLs.

---

## Step 6 — First admin account

After running `schema.sql` in Supabase:

1. Register an account through the SportBridge frontend using the email you want as super admin.
2. Confirm the email in your inbox.
3. In the Supabase **SQL Editor** run:

```sql
update public.profiles
set role = 'super_admin'
where email = 'your-admin@email.com';
```

4. Sign back in — the dashboard will show the admin panel.

---

## Local MySQL databases (Laravel dev only)

All three databases are confirmed present on XAMPP:

| Database | Tables | Purpose |
|---|---|---|
| `football_connect` | 40 | Main app (users, players, jobs, feed, chat, …) |
| `football_connect_basketball` | 9 | Basketball-specific tables (separate DB by design) |
| `football_connect_admin` | 2 | Super Admin reporting snapshot |

The `.env` file already points at these with `DB_USERNAME=root` and no password (default XAMPP). All migrations are fully applied — `php artisan migrate:status` shows zero pending.

---

## Local checks before pushing

```powershell
# Frontend
Push-Location frontend
npm ci
npm run lint
npm run build
Pop-Location

# Laravel
vendor/bin/pint --test
vendor/bin/phpunit
```

---

## Serverless functions

| Path | Purpose |
|---|---|
| `api/notify.js` | Transactional emails via Brevo. `POST /api/notify` with `{ type, to, name?, data? }`. Guarded by `NOTIFY_SECRET` env var when set. |

The `api/` directory at the repository root is Vercel's serverless function directory. Functions are auto-deployed alongside the frontend.
