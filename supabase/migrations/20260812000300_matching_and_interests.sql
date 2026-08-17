-- MIGRATION 003: Matching and Interests
-- Creates match and interest tables for the matching/discovery feature
-- Depends on: 001_users_and_auth.sql, 002_profiles_and_preferences.sql

-- ============================================================================
-- MATCHES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  target_profile_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,

  compatibility_score INT DEFAULT 0 CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
  mutual_interests TEXT[] DEFAULT ARRAY[]::TEXT[],
  ai_recommendation_reason TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE(profile_id, target_profile_id),
  CONSTRAINT no_self_match CHECK (profile_id != target_profile_id)
);

CREATE INDEX idx_matches_profile_id ON public.matches(profile_id);
CREATE INDEX idx_matches_target_profile_id ON public.matches(target_profile_id);
CREATE INDEX idx_matches_compatibility ON public.matches(compatibility_score DESC);
CREATE INDEX idx_matches_created_at ON public.matches(created_at DESC);

-- ============================================================================
-- INTERESTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  to_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,

  status VARCHAR(50) NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'BLOCKED')),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  responded_at TIMESTAMP,
  expires_at TIMESTAMP,  -- Auto-expire after 30 days

  UNIQUE(from_user_id, to_user_id),
  CONSTRAINT no_self_interest CHECK (from_user_id != to_user_id)
);

CREATE INDEX idx_interests_from_user ON public.interests(from_user_id);
CREATE INDEX idx_interests_to_user ON public.interests(to_user_id);
CREATE INDEX idx_interests_status ON public.interests(status);
CREATE INDEX idx_interests_created_at ON public.interests(created_at DESC);
CREATE INDEX idx_interests_expires_at ON public.interests(expires_at) WHERE expires_at IS NOT NULL;

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;

-- MATCHES: All users can view (for discovery)
CREATE POLICY "Users view matches"
  ON public.matches FOR SELECT
  USING (TRUE);

-- MATCHES: Service role only (backend generates)
CREATE POLICY "Service role manages matches"
  ON public.matches FOR ALL
  USING (current_setting('role') = 'service_role');

-- INTERESTS: Users view own sent/received
CREATE POLICY "Users view own interests"
  ON public.interests FOR SELECT
  USING (from_user_id = auth.uid() OR to_user_id = auth.uid());

-- INTERESTS: Users can send interest
CREATE POLICY "Users send interest"
  ON public.interests FOR INSERT
  WITH CHECK (from_user_id = auth.uid());

-- INTERESTS: Users can accept/reject
CREATE POLICY "Users respond to interest"
  ON public.interests FOR UPDATE
  USING (to_user_id = auth.uid())
  WITH CHECK (to_user_id = auth.uid());

-- INTERESTS: Admins can manage
CREATE POLICY "Admins manage interests"
  ON public.interests FOR ALL
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER matches_updated_at_trigger
BEFORE UPDATE ON public.matches
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Auto-expire interests after 30 days
CREATE OR REPLACE FUNCTION public.expire_old_interests()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.interests
  SET status = 'EXPIRED'
  WHERE status = 'PENDING'
    AND created_at < NOW() - INTERVAL '30 days';
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- GRANTS
-- ============================================================================

GRANT SELECT ON public.matches TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.interests TO authenticated;

GRANT ALL ON public.matches TO service_role;
GRANT ALL ON public.interests TO service_role;
