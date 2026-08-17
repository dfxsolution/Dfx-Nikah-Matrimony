-- MIGRATION 022: Verification Status Visibility (Checkpoint 4F)
--
-- Checkpoint 4F instruction 15 requires the Profile/Matching modules'
-- `isVerified` field to come from the Verification domain
-- (verification_documents.status = 'APPROVED'), not the email-confirmation
-- proxy used since Checkpoint 4B. That worked for a user's OWN profile
-- (RLS already allows "Users view own verification"), but viewing ANOTHER
-- member's profile/feed card needs to know whether THEY are identity
-- verified, and no existing policy permits that — verification_documents
-- is otherwise owner+admin only, correctly, since it holds document
-- numbers, image URLs, and admin notes.
--
-- Fix: a narrow SELECT policy reusing the same is_profile_visible_to()
-- helper from Checkpoint 4C — a caller may read the verification_documents
-- ROW of any user whose profile they can already see. This does NOT limit
-- which COLUMNS are readable (RLS is row-level, not column-level); the
-- application code is the enforcement point and must project ONLY the
-- `status` column in this cross-user context — never document_number,
-- front/back/selfie image URLs, or admin_note. This mirrors the exact
-- pattern already used for the `users` table fix in migration
-- 20260812001800 (RLS decides row visibility, application code decides
-- column projection) and is documented here so the constraint is explicit,
-- not incidental.
--
-- Depends on: 20260812000600_verification.sql, 20260812001800 (helper function)

CREATE POLICY "Members view verification status of visible profiles"
  ON public.verification_documents FOR SELECT
  USING (public.is_profile_visible_to(auth.uid(), verification_documents.user_id));
