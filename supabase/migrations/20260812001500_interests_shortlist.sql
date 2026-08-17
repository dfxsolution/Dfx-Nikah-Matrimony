-- MIGRATION 015: Interests Shortlist Flag (Checkpoint 4C)
--
-- REASON: docs/API-REQUIREMENTS.md documents INTEREST.005 (POST
-- /api/v1/interests/{id}/shortlist) as a real, in-scope endpoint, but no
-- column anywhere represents "shortlisted" — the frontend's
-- toggleShortlist() is a pure no-op mock. This is a genuine requirement
-- gap, not an invented feature. Additive only: one nullable-with-default
-- boolean column, no existing data affected.
--
-- Depends on: 20260812000300_matching_and_interests.sql

ALTER TABLE public.interests ADD COLUMN IF NOT EXISTS is_shortlisted BOOLEAN DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_interests_shortlisted
  ON public.interests(from_user_id, is_shortlisted) WHERE is_shortlisted = TRUE;
