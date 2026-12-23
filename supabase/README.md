# SportBridge Supabase setup

`schema.sql` is the complete initial Supabase schema for the React frontend deployed on Vercel. It is designed to be re-runnable and creates the account/profile, academy, agent, coach, player/team, media, feed, jobs/applications, watchlists, access requests, conversations/messages, ratings/recommendations, reports/admin logs, saved searches, trials/try-outs, push subscription, and storage structures. It includes the `sports_analyst` account role and public community-feed media. Row-level security is enabled on all public tables.

## Apply the schema

1. Back up any existing Supabase project data before changing a live project.
2. In the intended Supabase project, open **SQL Editor → New query**.
3. Copy the entire contents of this file, paste it into the editor, and run it.
4. Confirm the query completes and check **Table Editor** for the tables. In **Storage**, confirm `public-media` and `private-documents` exist.
5. In **Project Settings → API**, copy the Project URL and public anon/publishable key. Do not use a service-role/secret key in the browser.

## First administrator

1. Create and confirm an account through the app first so its `auth.users` and `public.profiles` rows exist.
2. In SQL Editor, promote only that account by replacing the email below with the exact admin email:

	```sql
	update public.profiles
	set role = 'super_admin', updated_at = now()
	where email = 'admin@example.com';
	```

3. Confirm exactly one row was updated. Public sign-up metadata cannot grant `super_admin`; users cannot change their own role/status through the app.

## Security and storage

- `profiles.email`, phone, role, status, and private fields are not publicly readable. Profile owners can update allowed personal fields; admins can moderate accounts.
- Player, club, agent, coach, feed, and job listings are visible only when explicitly public/active. Player profiles default to private until the owner opts in.
- CVs, identity/license documents, and private notes belong in `private-documents`, which is not a public bucket. Store objects under `<auth-user-id>/<file-name>` and issue signed URLs only after authorization.
- `public-media` is intentionally public for assets users choose to display publicly, including community-feed photos and videos. Upload under `<auth-user-id>/<file-name>` and mark metadata `visibility = 'public'`.
- `private-media` stores owner-only images/videos. It is not a public bucket; store objects under `<auth-user-id>/<file-name>`.
- Never put CVs, identity documents, licenses, credentials, or private messages in `public-media`. Store documents in `private-documents`; the schema rejects document metadata that points to the public bucket.
- Conversations/messages, applications, watchlists, saved searches, access requests, push tokens, and reports are restricted to their owners/participants or administrators as appropriate.
- The browser receives only the anon/publishable key. Never expose `SUPABASE_SERVICE_ROLE_KEY` or provider credentials in `VITE_*` variables.

## Vercel variables

Configure these in Vercel for the frontend build and the serverless notify function (`api/notify.js`), then redeploy:

```text
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<public-anon-or-publishable-key>
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<public-anon-or-publishable-key>
```

The two `VITE_` values are embedded in the React build. The unprefixed pair is used by the `api/notify.js` serverless function deployed with the Vercel project. Use the same project and public key for both pairs.

## Migration boundary

This schema is the Supabase backend contract for the React frontend deployed on Vercel; it does not automatically migrate existing Laravel/MySQL records. Export/import legacy data separately after mapping and reviewing privacy fields. Apply schema changes in versioned SQL migrations and keep `schema.sql` as the complete fresh-project setup script.

## Existing-project trust and badge upgrades

The public badge view (`public_profile_badges`) with its computed PostgREST relationships for players, jobs, feed posts, and opportunities, the trust-and-safety helper functions (`current_user_is_verified()`, `profile_is_active(uuid)`, `current_user_is_admin()`), the profile verification trigger, and the patched profile/job/feed columns and column grants described below are all part of `schema.sql` itself; no separate badge, trust-safety, or column-patch scripts are required. Fresh projects get these capabilities by running `schema.sql`; existing projects should re-run `schema.sql` (its statements are guarded and re-runnable) before applying the migrations below.

After confirming the base tables from `schema.sql` exist, run these migrations in order in the intended Supabase project's SQL Editor:

1. `migrations/20261027000000_sports_analyst_support.sql` updates an existing project with the Sports Analyst role, coach-profile provisioning, manager job/recommendation permissions, and the community media upload limit. New projects that applied the current `schema.sql` already include these role and permission rules.
2. `migrations/20261218000000_split_anon_rls_admin_policies.sql` separates public and authenticated read policies so anonymous requests never invoke admin-only or owner-only helper functions.
3. `migrations/20261219000000_security_events.sql` creates the restricted security-event inbox used by the React admin dashboard. Apply it after the other migrations, then sign in as a super admin and open **Security** in the dashboard.

The migration scripts use transactions. If one reports an error, its transaction should be rolled back; fix the cause and rerun the complete file. They require the base application tables (including `profiles`, `players`, `opportunities`, `media_assets`, and `uploads`) and are not replacements for initial setup with `schema.sql`.

The browser bridge reports React crashes, uncaught JavaScript errors, unhandled promise rejections, and Content Security Policy violations. It stores only a fixed event category, sanitized error class, and page path (without query strings, error messages, or stack traces). Repeated identical events are suppressed in the browser for one minute. Only signed-in users can submit reports; authenticated users are limited to 20 events per 10 minutes. Row-level security lets only super admins read or update the inbox.

`schema.sql` also adds `profiles.country` and `profiles.region` for older projects and grants authenticated profile owners the column-level update permission used by Account Details; the admin user list reads those same fields. It adds `jobs.country` and `feed_posts.training_duration_minutes`, which are selected by the job board and community feed, and refreshes the anonymous job-board column grants so the country field (and the other job filters) remain readable. No location is collected automatically; after re-running `schema.sql`, reload the admin dashboard.

For local Supabase development only, the `demo/` scripts seed fictional demo accounts: run `demo/step1-prepare.sql`, `demo/step2-admin.sql`, `demo/step3-coaches-analysts.sql`, `demo/step4-agents-clubs.sql`, and `demo/step5-players.sql` in order, then `demo/step6-verify-all.sql` to confirm every expected account passes its checks. `STEP1-cleanup.sql` followed by `FINAL-seed-60-users.sql` seeds 60 mixed demo users instead, and `demo/create-female-demo-accounts.sql`, `demo/setup-new-demo-profiles.sql`, `demo/fix-demo-passwords.sql`, `demo/fix-login-now.sql`, `demo/disable-email-confirm.sql`, and `demo/delete-old-demo-accounts.sql` create, repair, or reset demo accounts. Their emails and passwords are documented inside those scripts and in `demo/NEW-DEMO-ACCOUNTS.md`. Names and descriptions visibly identify the profiles as demos. Do not run any demo script against production.
