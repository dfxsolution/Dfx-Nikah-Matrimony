-- MIGRATION 013: Profile Field Alignment (Checkpoint 4B)
-- Additive-only fix for 2 real gaps found comparing the already-built
-- frontend profile forms (src/features/profile-forms/schemas/index.ts)
-- against the validated user_profiles schema:
--
-- 1. profile_visibility / photo_visibility CHECK constraints were narrower
--    than the frontend's privacySettingsSchema enum values — a user
--    selecting "Public" or "Matches Only" / "Request" visibility would hit
--    a DB constraint violation. Widened, not narrowed — existing approved
--    values ('members','hidden','matches_only') remain valid.
-- 2. 7 fields the frontend's personal/professional/family/lifestyle forms
--    already collect had no matching column: complexion, income_band,
--    family_type, father_occupation, mother_occupation, siblings_count,
--    diet. Added as nullable columns — no backfill needed, no existing
--    row is affected.
--
-- Nothing destructive: no column dropped, no constraint narrowed, no data
-- modified. Depends on: 20260812000200_profiles_and_preferences.sql

ALTER TABLE public.user_profiles DROP CONSTRAINT IF EXISTS user_profiles_profile_visibility_check;
ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_profile_visibility_check
  CHECK (profile_visibility IN ('public', 'members', 'matches_only', 'hidden'));

ALTER TABLE public.user_profiles DROP CONSTRAINT IF EXISTS user_profiles_photo_visibility_check;
ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_photo_visibility_check
  CHECK (photo_visibility IN ('public', 'members', 'matches_only', 'hidden', 'request'));

ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS complexion VARCHAR(50);
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS income_band VARCHAR(100);
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS family_type VARCHAR(50);
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS father_occupation VARCHAR(255);
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS mother_occupation VARCHAR(255);
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS siblings_count INT;
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS diet VARCHAR(50);
