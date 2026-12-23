# SportBridge

A multi-sport (football & basketball) talent and recruitment platform connecting **Academies/Clubs**, **Agents/Scouts**, and **Coaches/Managers**. Academies showcase players and post jobs. Agents discover players and request access to full profiles. Coaches browse and apply to jobs. A Super Admin moderates every account and piece of content.

Production frontend: React/Vite in `frontend/`, hosted by Vercel and backed by Supabase. See [SYSTEM_GUIDE.md](SYSTEM_GUIDE.md) for roles, verification, moderation, payments, and product capabilities, and [DEPLOYMENT.md](DEPLOYMENT.md) for provider setup, database schema, and hosting.

The Laravel 12/MySQL application below is the legacy implementation retained for local development and reference; it is not deployed by the Vercel/Supabase architecture.

## Local Development Setup

### Prerequisites

- **XAMPP** (MySQL 8 must be running before any artisan command)
- **PHP 8.2+** with extensions: `pdo_mysql`, `pdo_sqlite` (tests), `gd`, `zip`
- **Composer 2.x**
- **Node.js 18+** / npm

### Step-by-step

1. **Clone the repo and copy the environment file**

   ```bash
   git clone <repo-url> SportBridge
   cd SportBridge
   cp .env.example .env
   ```

   Open `.env` and fill in real values: MySQL credentials (`DB_USERNAME`, `DB_PASSWORD`), Brevo SMTP, Supabase keys, VAPID keys, and `ADMIN_EMAIL`/`ADMIN_PASSWORD` (the super-admin seed account).

2. **Install PHP dependencies**

   ```bash
   composer install
   ```

3. **Generate the application key**

   ```bash
   php artisan key:generate
   ```

4. **Create all three databases, run all migrations, and seed**

   ```bash
   php artisan db:fresh-all --seed
   ```

   This single command drops and rebuilds `football_connect`, `football_connect_basketball`, and `football_connect_admin`, runs all migrations across all three connections, then runs `AdminSeeder` (creates the super-admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD`), `DemoSeeder`, and `DemoCredentialsSeeder` (creates demo accounts for every role).

   > **Do not use `php artisan migrate:fresh`** — it only touches the default connection and breaks the basketball and admin databases.

5. **Start the application**

   ```bash
   php artisan serve
   ```

   The app runs at `http://localhost:8000`, matching `APP_URL` in `.env`.

6. **Demo login credentials**

   | Role | Email | Password |
   |---|---|---|
   | Super Admin | `sportbridge.online@gmail.com` (from `ADMIN_EMAIL`) | value from `ADMIN_PASSWORD` |
   | Academy (football) | `demo.academy@sportbridge.test` | `Password!2026` |
   | Agent (football) | `demo.agent@sportbridge.test` | `Password!2026` |
   | Coach (football) | `demo.coach@sportbridge.test` | `Password!2026` |
   | Player (football) | `demo.player@sportbridge.test` | `Password!2026` |
   | Academy (basketball) | `demo.academy.b@sportbridge.test` | `Password!2026` |
   | Agent (basketball) | `demo.agent.b@sportbridge.test` | `Password!2026` |
   | Coach (basketball) | `demo.coach.b@sportbridge.test` | `Password!2026` |
   | Player (basketball) | `demo.player.b@sportbridge.test` | `Password!2026` |

7. **Alternative: XAMPP Apache**

   If you prefer Apache over `php artisan serve`, point your browser to `http://localhost/SportBridge/public/` — Apache serves `public/index.php` directly. Run `php artisan storage:link` once to create the public storage symlink.

8. **React frontend (Supabase)**

   The React/Vite frontend lives in `frontend/`. For local frontend development:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   The frontend is backed by Supabase (Postgres). See [supabase/RUNBOOK.md](supabase/RUNBOOK.md) for the exact ordered SQL files to execute against your Supabase project.

9. **No push/deploy from local**

   Test everything locally first. The React frontend deploys to Vercel; the Laravel app is not deployed by the Vercel/Supabase architecture — it is the local development and reference implementation only.

## Legacy Laravel stack

| Layer | Choice |
|---|---|
| Framework | Laravel 12, PHP 8.2+ |
| Database | MySQL 8, Eloquent |
| Frontend | Bootstrap 5.3 (CDN), Vanilla ES6 modules |
| Auth | Laravel Breeze (Blade) + role middleware + Policies |
| Storage | `public` disk (dev), S3-ready |
| Images | Intervention Image v3, queued WebP thumbnails |
| Excel/CSV | maatwebsite/excel |
| Real-time | Laravel Echo + Pusher, with a 5s polling fallback |
| Queues | Database driver |
| Testing | PHPUnit (SQLite in-memory) |

## Requirements

- PHP 8.2+ with the `pdo_mysql`, `pdo_sqlite` (for tests), `gd`, and `zip` extensions enabled
- Composer 2.x
- Node.js 18+ / npm
- MySQL 8

## Setup

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Edit `.env` and set your MySQL credentials (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`), then create all three physical databases — football, basketball, and the Super Admin's own reporting database (see "Three databases, on purpose" below):

```sql
CREATE DATABASE football_connect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE football_connect_basketball CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE football_connect_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Continue setup:

```bash
php artisan migrate --seed
php artisan storage:link
```

### Three databases, on purpose

Football and basketball data live in two physically separate MySQL databases (`DB_DATABASE` / `DB_BASKETBALL_DATABASE`) behind one Laravel app — see `config/database.php`. A third, `DB_ADMIN_DATABASE`, holds a **read-only reporting snapshot** for the Super Admin only: every user record, split into a `football_user_records` table and a `basketball_user_records` table. It is never written to live by the app — rebuild it on demand from `/admin/data-records` or:

```bash
php artisan admin:sync-user-records
```

`php artisan migrate:fresh` only drops tables on the *default* connection, which silently breaks the basketball and admin databases (they're left in place, so the next migration run fails with "table already exists"). Use this project's own command instead, which drops and rebuilds all three:

```bash
php artisan db:fresh-all --seed
```

`migrate --seed` runs `AdminSeeder` only. It creates the super admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` in `.env`; no demo accounts or sample data are created.

Run the app (in separate terminals):

```bash
php artisan serve
php artisan queue:work
npm run dev
```

Or all at once:

```bash
composer run dev
```

Visit `http://localhost:8000`. Log in as the seeded super admin using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`, or register a new account.

## Running tests

```bash
vendor/bin/phpunit
```

Tests run against an in-memory SQLite database (configured in `phpunit.xml`) and don't touch your development MySQL database. Coverage includes: each registration flow, role-based route access (e.g. a coach hitting `/admin` gets 403), player CRUD authorization, job application uniqueness, message authorization, and admin approve/deny.

## Code style

```bash
./vendor/bin/pint
```

Laravel Pint enforces PSR-12. Run it before committing.

## Real-time chat

Chat falls back to 5-second polling (`/api/conversations/{id}/poll`) out of the box — no extra setup needed. To enable real-time delivery via Pusher, set these in `.env` and rebuild assets:

```
BROADCAST_CONNECTION=pusher
PUSHER_APP_ID=...
PUSHER_APP_KEY=...
PUSHER_APP_SECRET=...
PUSHER_APP_CLUSTER=...
```

`resources/js/echo.js` only initializes Laravel Echo when `VITE_PUSHER_APP_KEY` is present, so leaving it blank keeps the app on the polling path.

## Project structure notes

- **Roles**: `super_admin`, `academy`, `agent`, `coach`, `player` — see `App\Models\User` constants.
- **Statuses**: `pending`, `active`, `suspended`, `denied`. Registration has no approval gate — every role goes `active` immediately (`App\Services\RegistrationService`); `pending`/`denied` exist for accounts a Super Admin has manually reviewed and acted on. `App\Http\Middleware\CheckUserStatus` logs out suspended/denied users on their next request, and `App\Http\Middleware\EnsureAccountIsActive` keeps pending users on the read-only holding page instead of their role dashboard.
- **Authorization**: every write route is covered by a Form Request (`app/Http/Requests`) plus a Policy (`app/Policies`), registered in `App\Providers\AuthServiceProvider`.
- **Business logic**: lives in `app/Services`, not controllers (registration, moderation, reports, access requests, job applications, image handling, YouTube URL parsing, Excel import, profile completeness).
- **Sensitive documents** (license certificates, ID documents, CVs, agent supporting documents) are stored on the private `local` disk and served only through signed, authorization-checked routes in `App\Http\Controllers\DocumentController` — never a public URL.
- **Navigation**: the dashboard sidebar is data-driven from `config/navigation.php`, keyed by role.

## Trust & safety

- **Complaints**: any active user can report another account (`/users/{user}/report`) with a reason and optional details. Filing a report never changes the account's status automatically — it's purely a signal that lands in the Super Admin's queue at `/admin/reports` and by email/database notification. A Super Admin investigates and decides whether to suspend, deny, or dismiss using the normal moderation actions, then marks the report(s) actioned. See `App\Services\ReportService`.
- **Agent ratings require a real interaction**: a user can only leave a star rating on an agent if they've either messaged that agent or had an access request the agent granted (`AgentProfile::hasProvidedServiceTo()`) — an existing rating can always be updated. Recommendations (referring a player *to* an agent) are intentionally not gated the same way, since that feature is about introducing new talent, not reviewing past service.
- **Agent supporting documents**: agents can upload additional verification documents (licenses, certificates) from their dashboard, viewable only by themselves and Super Admin (`App\Http\Controllers\AgentDocumentController`).

## Deployment notes

1. **Environment**: set `APP_ENV=production`, `APP_DEBUG=false`, and `SESSION_SECURE_COOKIE=true` (requires HTTPS).
2. **Storage**: switch `FILESYSTEM_DISK=s3` and fill in the `AWS_*` variables in `config/filesystems.php`'s `s3` disk. Private documents should move to a private S3 bucket/prefix — update `DocumentController` if you introduce a second private disk.
3. **Queue**: run a persistent worker (`php artisan queue:work --daemon`) under a process supervisor (Supervisor, systemd) — thumbnail generation and all notification emails are queued.
4. **Cache/route/view caching**: run `php artisan config:cache route:cache view:cache` as part of your deploy step, and clear them again before the next deploy.
5. **Build assets**: run `npm run build` during deploy (do not ship `npm run dev`/HMR to production).
6. **Migrations**: run `php artisan migrate --force` (never run `--seed` against production — `DemoSeeder` is for local/demo environments only; never run `db:fresh-all` against production either, it drops every table across all three databases). Run `AdminSeeder` once, manually, with a strong `ADMIN_PASSWORD`, then rotate it. Schedule `php artisan admin:sync-user-records` (or trigger it from `/admin/data-records`) periodically to keep the Super Admin's reporting snapshot current.
7. **Mail**: point `MAIL_MAILER` at a real transactional provider (Postmark, SES, etc.) — registration/moderation/job-application notifications all send email.
8. **Broadcasting**: configure real Pusher (or a Pusher-protocol-compatible) credentials if you want live chat instead of the polling fallback.
9. **HTTPS**: terminate TLS in front of the app (load balancer/reverse proxy) and ensure `APP_URL` matches the public HTTPS URL so signed document links and asset URLs resolve correctly.

## Security / credential rotation

Live credentials live only in the local, git-ignored `.env` — never in `.env.example`, `frontend/.env.example`, commits, or any browser-reachable code. Because an earlier revision of this repository carried real values in a tracked `.env`, treat every secret from that period as exposed and rotate it on its provider:

- **Brevo SMTP** (`MAIL_USERNAME` / `MAIL_PASSWORD`): generate a new SMTP key in the Brevo dashboard and replace it in `.env` (and in the serverless function's `BREVO_API_KEY` variable on Vercel).
- **Supabase service role** (`SUPABASE_SERVICE_ROLE_KEY`): rotate the service-role JWT from the Supabase dashboard. It bypasses row-level security, so keep it server-side only.
- **Supabase anon keys** (`SUPABASE_ANON_KEY`, `VITE_SUPABASE_ANON_KEY`): rotate any anon key that was published alongside the exposed repository content.
- **VAPID push keys** (`VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY`): regenerate the pair with the artisan command in `.env.example`, store the new values in `.env`, and re-subscribe browsers (old subscriptions become invalid).
- **Admin password** (`ADMIN_PASSWORD`): change the seeded super admin's password both in `.env` and in the application after the next `AdminSeeder` run.

Rotating old values out of git history additionally requires rewriting that history (for example with `git filter-repo`) and force-pushing affected branches — an operator action performed outside this repository, after rotation makes the old values harmless.
