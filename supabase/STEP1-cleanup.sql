-- =============================================================================
-- STEP 1: Run this FIRST before FINAL-seed-60-users.sql
-- Cleans up all partial test data
-- =============================================================================

SET session_replication_role = replica;

DELETE FROM public.players         WHERE profile_id IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.coach_profiles  WHERE user_id    IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.agent_profiles  WHERE user_id    IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.clubs           WHERE owner_id   IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.messages        WHERE sender_id  IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.conversations   WHERE initiator_id IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test')
                                      OR recipient_id  IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.verification_requests WHERE user_id IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.notifications   WHERE user_id    IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM public.profiles        WHERE id         IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM auth.identities        WHERE user_id    IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM auth.sessions          WHERE user_id    IN (SELECT id FROM auth.users WHERE email LIKE '%@sportbridge.test');
DELETE FROM auth.users             WHERE email LIKE '%@sportbridge.test';

SET session_replication_role = DEFAULT;

SELECT 
  (SELECT COUNT(*) FROM auth.users   WHERE email LIKE '%@sportbridge.test') AS auth_users_remaining,
  (SELECT COUNT(*) FROM public.profiles WHERE email LIKE '%@sportbridge.test') AS profiles_remaining;
