-- MIGRATION 016: Profile Location Columns (Checkpoint 4C)
--
-- REASON: MATCH.001's documented `location` filter and the frontend's
-- MatchProfile.location field have NO backing anywhere — user_profiles has
-- no city/country column (only user_preferences.preferred_location_* exists,
-- which is what a member wants in a PARTNER, not their own location). This
-- predates Checkpoint 4C (should have surfaced in the 4B Profile audit) but
-- only became blocking when implementing the Matching feed's location filter.
--
-- Adding the minimal columns needed for the filter to function. NOT
-- modifying the Profile module's editable sections or the frontend forms in
-- this migration — src/features/profile-forms/schemas/index.ts has no
-- city/country field in any of its 8 sections either, so there is currently
-- no UI path for a member to set this. That is a follow-up for whoever owns
-- the Profile module next; documented, not silently patched around.
--
-- Depends on: 20260812000200_profiles_and_preferences.sql

ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS city VARCHAR(255);
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS country VARCHAR(100);

CREATE INDEX IF NOT EXISTS idx_user_profiles_country ON public.user_profiles(country);
