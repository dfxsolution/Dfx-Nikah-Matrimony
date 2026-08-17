-- MIGRATION 023: Verification Resubmit Policy (Checkpoint 4F)
--
-- REASON: verification_documents has UNIQUE(user_id) — a resubmission after
-- REJECTED/RESUBMIT must UPDATE the existing row, there is no second INSERT
-- possible. But the only existing UPDATE policy is "Admins review
-- verification" (admin-only) — a member has no RLS path to update their
-- own row at all. Fixed with an owner-scoped UPDATE policy; the specific
-- rule "resubmission is only valid from REJECTED/RESUBMIT status" is
-- enforced in the application layer (verification.service.ts), the same
-- division of responsibility already used for the Interests state machine
-- (RLS grants ownership-based row access; business logic enforces which
-- transitions are valid).
--
-- Depends on: 20260812000600_verification.sql

CREATE POLICY "Users resubmit own verification"
  ON public.verification_documents FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
