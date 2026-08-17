-- MIGRATION 017: Interests Sender-Withdraw Policy (Checkpoint 4C)
--
-- REASON: migration 20260812000300 gave the RECEIVER an UPDATE policy
-- ("Users respond to interest", to_user_id = auth.uid()) for accept/reject,
-- but the SENDER has no UPDATE policy at all. The frontend has a real,
-- already-wired withdraw-interest flow (src/hooks/useMatchActions.ts ->
-- storefrontInteractionService.withdrawInterest) with no corresponding
-- documented endpoint in docs/API-REQUIREMENTS.md — flagged in the 4C
-- pre-coding audit as a genuine frontend requirement missing from the API
-- inventory. Adding DELETE /api/v1/interests/{id}/withdraw (mirrors
-- INTEREST.003's DELETE-for-lifecycle-end style) requires the sender to be
-- able to update their own row's status to WITHDRAWN.
--
-- Depends on: 20260812000300_matching_and_interests.sql

CREATE POLICY "Users withdraw own sent interest"
  ON public.interests FOR UPDATE
  USING (from_user_id = auth.uid())
  WITH CHECK (from_user_id = auth.uid());
