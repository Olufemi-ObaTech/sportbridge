-- =============================================================================
-- SportBridge — Clean up unused/redundant tables
-- Review CAREFULLY before running — these tables have no active code references
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- Check what tables exist first
SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;

-- =============================================================================
-- TABLES TO KEEP (actively used by frontend code):
-- profiles, players, clubs, coach_profiles, agent_profiles
-- verification_requests, conversations, messages, notifications
-- jobs, applications, opportunities, feed_posts, post_comments, post_likes
-- media_assets, access_requests, contact_unlocks, agent_recommendations
-- academy_player_verifications, tryouts (if exists), reports, watchlist
-- groups, group_members, group_messages, group_meetings (new)
-- =============================================================================

-- Remove old/unused tables (uncomment ONLY after confirming they are not used)

-- Duplicate/old function tables (if they exist):
-- DROP TABLE IF EXISTS public.player_history CASCADE;    -- replaced by career in players
-- DROP TABLE IF EXISTS public.player_private CASCADE;    -- replaced by profiles fields

-- Remove ALL test seed data (safe to run anytime)
-- This cleans up the @sportbridge.test accounts from seeding
DELETE FROM public.group_messages WHERE sender_id IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.group_members  WHERE user_id  IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.group_meetings WHERE created_by IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.players        WHERE profile_id IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.coach_profiles WHERE user_id    IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.agent_profiles WHERE user_id    IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.clubs          WHERE owner_id   IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.notifications  WHERE user_id    IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.profiles       WHERE id         IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM auth.identities       WHERE user_id    IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM auth.sessions         WHERE user_id    IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM auth.users            WHERE email LIKE '%@sportbridge.test';

-- Verify cleanup
SELECT
  (SELECT COUNT(*) FROM auth.users     WHERE email LIKE '%@sportbridge.test') AS test_users,
  (SELECT COUNT(*) FROM public.profiles WHERE email LIKE '%@sportbridge.test') AS test_profiles,
  (SELECT COUNT(*) FROM public.profiles WHERE role != 'super_admin') AS real_users,
  (SELECT COUNT(*) FROM public.players) AS total_players,
  (SELECT COUNT(*) FROM public.groups)  AS total_groups;
