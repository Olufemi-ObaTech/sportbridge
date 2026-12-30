# SportBridge — Supabase SQL File Index

## ⚠️ URGENT — Run this first if you see "permission denied" errors

```
fix-all-dashboard-rls.sql
```

This fixes ALL "permission denied for table X" errors across every dashboard type.
Run it in Supabase SQL Editor: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new

---

## Active files (run in Supabase SQL Editor)

| File | Purpose | When to run |
|------|---------|-------------|
| `fix-all-dashboard-rls.sql` | **FIXES all RLS permission errors** for players, coaches, agents, academies, analysts | ⚡ Run NOW — fixes the "permission denied" errors |
| `migrations/20261218000000_split_anon_rls_admin_policies.sql` | Separates anonymous public reads from authenticated owner/admin reads | Run after the baseline RLS helpers and tables exist |
| `ai-scout-schema.sql` | Creates `ai_scout_reports` table + RLS policies | Run once — required for AI Scout admin panel |
| `migrations/20261228000000_expand_currency_and_ai_report_visibility.sql` | Expands listing currencies, adds job currency, and adds `ai_scout_reports.is_public` | Run after `ai-scout-schema.sql` |
| `migrations/20261230000000_reconcile_frontend_dashboard_schema.sql` | Adds dashboard social/profile columns, application statuses, and owner-protected roster tables | Run after the baseline schema and preceding migrations |
| `fix-profiles-access.sql` | Fixes profile rows + RLS for dashboard loading | Run if users get 401 on dashboard load |
| `patch-player-search-permissions.sql` | Repairs public player/profile search permissions and verifies the required grants | Run after `fix-all-dashboard-rls.sql` if player search shows a permission error |
| `guardian-consent.sql` | Adds guardian consent columns to players table | Run when ready for under-18 consent feature |

## Run order (fresh setup)

1. `fix-profiles-access.sql` — creates missing profile rows, fixes profile RLS
2. `fix-all-dashboard-rls.sql` — fixes all table permissions for all dashboards
3. `migrations/20261218000000_split_anon_rls_admin_policies.sql` — split public and authenticated read policies
4. `ai-scout-schema.sql` — creates AI Scout reports table
5. `migrations/20261228000000_expand_currency_and_ai_report_visibility.sql` — currency and AI report schema updates
6. `migrations/20261230000000_reconcile_frontend_dashboard_schema.sql` — dashboard and roster schema
7. `patch-player-search-permissions.sql` — player search permissions
8. `guardian-consent.sql` — when ready

## Archive (`archive/`)

Historical SQL files kept for reference — do not re-run.

## Seeds (`archive/seeds/`)

Demo data — only for test environments.
