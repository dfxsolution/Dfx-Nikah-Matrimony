-- MIGRATION 002: Profiles and Preferences
-- Creates user profile, preferences, and photo tables
-- Depends on: 001_users_and_auth.sql

-- ============================================================================
-- USER_PROFILES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,

  -- Basic Info
  gender VARCHAR(20) NOT NULL CHECK (gender IN ('male', 'female', 'non-binary')),
  date_of_birth DATE NOT NULL,
  marital_status VARCHAR(50),
  has_children BOOLEAN DEFAULT FALSE,
  number_of_children INT,

  -- Islamic Info
  sect VARCHAR(50),
  prayer_frequency VARCHAR(50),
  religious_practice VARCHAR(50),
  revert BOOLEAN DEFAULT FALSE,
  ramadan_observance VARCHAR(50),

  -- Physical
  height_cm INT,
  weight_kg INT,

  -- Professional
  profession VARCHAR(255),
  education_level VARCHAR(100),
  industry VARCHAR(100),
  job_title VARCHAR(255),

  -- Lifestyle
  languages TEXT[] DEFAULT ARRAY[]::TEXT[],
  smoking BOOLEAN DEFAULT FALSE,
  relocation_willing BOOLEAN DEFAULT FALSE,
  family_values VARCHAR(100),

  -- Profile Text
  about_me TEXT,
  partner_preferences TEXT,
  bio TEXT,

  -- Privacy & Visibility
  profile_visibility VARCHAR(50) NOT NULL DEFAULT 'members'
    CHECK (profile_visibility IN ('members', 'hidden')),
  photo_visibility VARCHAR(50) NOT NULL DEFAULT 'members'
    CHECK (photo_visibility IN ('members', 'matches_only', 'hidden')),
  show_online_status BOOLEAN DEFAULT TRUE,
  blur_photos BOOLEAN DEFAULT FALSE,

  -- Completion & Status
  profile_completion_score INT DEFAULT 0 CHECK (profile_completion_score >= 0 AND profile_completion_score <= 100),
  is_profile_approved BOOLEAN DEFAULT FALSE,
  approval_status VARCHAR(50) CHECK (approval_status IN ('APPROVED', 'PENDING', 'REJECTED')),
  approval_reason_code VARCHAR(100),
  approval_rejected_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  approval_rejected_at TIMESTAMP,
  approval_admin_notes TEXT,

  -- Soft delete
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMP,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_profiles_user_id ON public.user_profiles(user_id);
CREATE INDEX idx_user_profiles_gender ON public.user_profiles(gender);
CREATE INDEX idx_user_profiles_approval_status ON public.user_profiles(approval_status);
CREATE INDEX idx_user_profiles_approval ON public.user_profiles(is_profile_approved);
CREATE INDEX idx_user_profiles_completion ON public.user_profiles(profile_completion_score DESC);
CREATE INDEX idx_user_profiles_created_at ON public.user_profiles(created_at DESC);
CREATE INDEX idx_user_profiles_deleted ON public.user_profiles(deleted_at) WHERE is_deleted = TRUE;

-- ============================================================================
-- USER_PREFERENCES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,

  -- Age & Timeline
  preferred_age_min INT,
  preferred_age_max INT,
  marriage_timeline VARCHAR(100),

  -- Islamic
  preferred_sect VARCHAR(50),
  preferred_practice VARCHAR(50),

  -- Location & Relocation
  preferred_location_city VARCHAR(255),
  preferred_location_country VARCHAR(100),
  relocation_willing BOOLEAN,

  -- Professional & Education
  preferred_education_level VARCHAR(100),
  preferred_career_type VARCHAR(100),

  -- Family & Lifestyle
  preferred_family_values VARCHAR(100),
  preferred_languages TEXT[] DEFAULT ARRAY[]::TEXT[],

  -- Completion
  completion_percentage INT DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_preferences_user_id ON public.user_preferences(user_id);

-- ============================================================================
-- PROFILE_PHOTOS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profile_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,

  photo_url TEXT NOT NULL,
  thumbnail_url TEXT,
  storage_key VARCHAR(500),

  is_primary BOOLEAN DEFAULT FALSE,
  display_order INT DEFAULT 999,

  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE(user_id, photo_url)
);

CREATE INDEX idx_profile_photos_user_id ON public.profile_photos(user_id);
CREATE INDEX idx_profile_photos_order ON public.profile_photos(user_id, display_order);
CREATE INDEX idx_profile_photos_primary ON public.profile_photos(user_id) WHERE is_primary = TRUE;

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_photos ENABLE ROW LEVEL SECURITY;

-- USER_PROFILES: Members view approved profiles
CREATE POLICY "Members view approved profiles"
  ON public.user_profiles FOR SELECT
  USING (
    is_profile_approved = TRUE
    AND profile_visibility = 'members'
    AND is_deleted = FALSE
  );

-- USER_PROFILES: Users view own profile
CREATE POLICY "Users view own profile"
  ON public.user_profiles FOR SELECT
  USING (user_id = auth.uid());

-- USER_PROFILES: Admins view all
CREATE POLICY "Admins view all profiles"
  ON public.user_profiles FOR SELECT
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- USER_PROFILES: Users update own
CREATE POLICY "Users update own profile"
  ON public.user_profiles FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- USER_PROFILES: Admins approve
CREATE POLICY "Admins approve profiles"
  ON public.user_profiles FOR UPDATE
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- PROFILE_PHOTOS: Members view approved photos
CREATE POLICY "Members view approved photos"
  ON public.profile_photos FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = profile_photos.user_id
      AND is_profile_approved = TRUE
      AND photo_visibility = 'members'
    )
  );

-- PROFILE_PHOTOS: Users manage own
CREATE POLICY "Users manage own photos"
  ON public.profile_photos FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- USER_PREFERENCES: Users manage own
CREATE POLICY "Users manage own preferences"
  ON public.user_preferences FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER user_profiles_updated_at_trigger
BEFORE UPDATE ON public.user_profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER user_preferences_updated_at_trigger
BEFORE UPDATE ON public.user_preferences
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- GRANTS
-- ============================================================================

-- CHECKPOINT 3B FIX: RLS defines "Users update own profile" (UPDATE),
-- "Admins approve profiles" (UPDATE), "Users manage own preferences" (ALL),
-- and "Users manage own photos" (ALL), but the original GRANTs here only
-- covered SELECT — Postgres denies at the table-privilege layer before RLS
-- is even consulted, so none of those policies could ever take effect via
-- PostgREST. Confirmed via real local testing (members could not update
-- their own profile). RLS still restricts rows to owner/admin as designed.
GRANT SELECT, UPDATE ON public.user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profile_photos TO authenticated;

GRANT ALL ON public.user_profiles TO service_role;
GRANT ALL ON public.user_preferences TO service_role;
GRANT ALL ON public.profile_photos TO service_role;
