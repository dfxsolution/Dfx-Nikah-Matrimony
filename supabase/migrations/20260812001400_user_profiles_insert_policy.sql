-- MIGRATION 014: user_profiles INSERT policy (Checkpoint 4B)
--
-- REAL BUG FOUND via live testing, not static review: migration
-- 20260812000200 gave user_profiles SELECT/UPDATE policies for the owner
-- but never an INSERT policy, and the Checkpoint 3B grant fix
-- (20260812000200's GRANT block) only added SELECT/UPDATE to `authenticated`
-- — not INSERT. A member has no way to create their own initial profile
-- row through their own session; every attempt fails RLS/grant-denied.
--
-- This was never caught earlier because prior RLS testing (Checkpoint 3B)
-- only exercised reads/updates against pre-seeded fixture rows, never
-- profile *creation* by the owner themselves.
--
-- Fix: add the missing GRANT INSERT and the missing owner-scoped INSERT
-- policy — symmetric with how profile_photos/user_preferences already work
-- ("Users manage own X" FOR ALL). Depends on: 20260812000200.

GRANT INSERT ON public.user_profiles TO authenticated;

CREATE POLICY "Users create own profile"
  ON public.user_profiles FOR INSERT
  WITH CHECK (user_id = auth.uid());
