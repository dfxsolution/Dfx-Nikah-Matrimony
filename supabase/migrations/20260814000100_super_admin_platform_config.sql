-- MIGRATION: Super Admin platform config (Checkpoint 4J)
--
-- Real gaps found while auditing SUP.004 (Feature Flags) and SUP.005
-- (Platform Settings) against the validated schema: NEITHER a feature-flag
-- table NOR a business-settings table exists anywhere. Both endpoints are
-- explicitly within the documented SUP.001-005 inventory (unlike CMS/
-- master-data/security-policy, which are NOT in that inventory and remain
-- deferred per this checkpoint's own scope instructions), so both are
-- built here as genuine, additive schema — not invented beyond what's
-- documented, and not expanded to cover the many OTHER super-admin mock
-- pages (white-label, AI config, Islamic config, backups, monitoring) that
-- have no SUP.* endpoint at all.

-- ============================================================================
-- FEATURE_FLAGS (SUP.004)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.feature_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  flag_key VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE public.feature_flags ENABLE ROW LEVEL SECURITY;

-- SUPER_ADMIN only, both read and write — matches SUP.004's own documented
-- "Authorization: SUPER_ADMIN" on BOTH GET and PATCH (unlike, say,
-- subscription_plans, which is intentionally public-readable).
CREATE POLICY "Super admins manage feature flags"
  ON public.feature_flags FOR ALL
  USING (public.user_has_scope(auth.uid(), ARRAY['SUPER_ADMIN']))
  WITH CHECK (public.user_has_scope(auth.uid(), ARRAY['SUPER_ADMIN']));

CREATE TRIGGER feature_flags_updated_at_trigger
BEFORE UPDATE ON public.feature_flags
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

GRANT SELECT, INSERT, UPDATE ON public.feature_flags TO authenticated;
GRANT ALL ON public.feature_flags TO service_role;

-- ============================================================================
-- BUSINESS_SETTINGS (SUP.005) — single-row config table.
-- The `id = 1` CHECK is the standard Postgres "singleton table" pattern:
-- it makes a second row structurally impossible (PRIMARY KEY + CHECK),
-- rather than relying on application code to enforce "there is only one".
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.business_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name VARCHAR(255),
  support_email VARCHAR(255),
  support_phone VARCHAR(50),
  office_address TEXT,
  primary_color VARCHAR(20),
  secondary_color VARCHAR(20),
  seo_title VARCHAR(255),
  seo_description TEXT,
  social_links JSONB DEFAULT '{}'::JSONB,
  updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO public.business_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Super admins manage business settings"
  ON public.business_settings FOR ALL
  USING (public.user_has_scope(auth.uid(), ARRAY['SUPER_ADMIN']))
  WITH CHECK (public.user_has_scope(auth.uid(), ARRAY['SUPER_ADMIN']));

CREATE TRIGGER business_settings_updated_at_trigger
BEFORE UPDATE ON public.business_settings
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

GRANT SELECT, UPDATE ON public.business_settings TO authenticated;
GRANT ALL ON public.business_settings TO service_role;

-- ============================================================================
-- AUDIT_LOGS.action — additive widening (same pattern as migration
-- 20260812002400's REQUEST_VERIFICATION_RESUBMIT addition). CREATE_ADMIN/
-- UPDATE_ADMIN/DELETE_ADMIN already existed (migration 008) and are reused
-- as-is for SUP.002 — these two are genuinely new action types with no
-- existing equivalent.
-- ============================================================================

ALTER TABLE public.audit_logs DROP CONSTRAINT audit_logs_action_check;
ALTER TABLE public.audit_logs ADD CONSTRAINT audit_logs_action_check CHECK (action IN (
  'LOGIN', 'LOGOUT', 'CREATE_USER', 'UPDATE_USER', 'DELETE_USER',
  'UPDATE_PROFILE', 'APPROVE_VERIFICATION', 'REJECT_VERIFICATION',
  'PROCESS_PAYMENT', 'REFUND_PAYMENT', 'UPDATE_SUBSCRIPTION',
  'BLOCK_USER', 'UNBLOCK_USER', 'APPROVE_PROFILE', 'REJECT_PROFILE',
  'CREATE_ADMIN', 'UPDATE_ADMIN', 'DELETE_ADMIN',
  'REQUEST_VERIFICATION_RESUBMIT',
  'UPDATE_FEATURE_FLAG', 'UPDATE_PLATFORM_SETTINGS'
));
