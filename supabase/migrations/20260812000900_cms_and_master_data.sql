-- MIGRATION 009: CMS and Master Data
-- Creates CMS content and master data reference tables
-- Depends on: 001_users_and_auth.sql

-- ============================================================================
-- CMS_FAQS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.cms_faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question VARCHAR(500) NOT NULL,
  answer TEXT NOT NULL,
  category VARCHAR(100),
  display_order INT DEFAULT 999,

  status VARCHAR(50) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED')),
  published_at TIMESTAMP,

  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cms_faqs_status ON public.cms_faqs(status);
CREATE INDEX idx_cms_faqs_category ON public.cms_faqs(category);
CREATE INDEX idx_cms_faqs_display_order ON public.cms_faqs(display_order);

-- ============================================================================
-- MASTER_DATA_COUNTRIES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.master_data_countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(2) NOT NULL UNIQUE,
  label VARCHAR(100) NOT NULL,

  is_active BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_master_data_countries_code ON public.master_data_countries(code);
CREATE INDEX idx_master_data_countries_active ON public.master_data_countries(is_active);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.cms_faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_data_countries ENABLE ROW LEVEL SECURITY;

-- CMS_FAQS: Anyone view published FAQs
CREATE POLICY "Anyone view published FAQs"
  ON public.cms_faqs FOR SELECT
  USING (status = 'PUBLISHED');

-- CMS_FAQS: Admins view all FAQs
CREATE POLICY "Admins view all FAQs"
  ON public.cms_faqs FOR SELECT
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- CMS_FAQS: Admins manage
CREATE POLICY "Admins manage FAQs"
  ON public.cms_faqs FOR ALL
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- MASTER_DATA_COUNTRIES: Anyone view
CREATE POLICY "Anyone view countries"
  ON public.master_data_countries FOR SELECT
  USING (is_active = TRUE);

-- MASTER_DATA_COUNTRIES: Admins manage
CREATE POLICY "Admins manage countries"
  ON public.master_data_countries FOR ALL
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER cms_faqs_updated_at_trigger
BEFORE UPDATE ON public.cms_faqs
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- GRANTS
-- ============================================================================

-- CHECKPOINT 3B FIX: "Admins manage FAQs"/"Admins manage countries" (ALL)
-- had no matching INSERT/UPDATE/DELETE grant to authenticated — admins could
-- not manage CMS content via PostgREST. anon/public stays SELECT-only.
GRANT SELECT ON public.cms_faqs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cms_faqs TO authenticated;
GRANT SELECT ON public.master_data_countries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.master_data_countries TO authenticated;

GRANT ALL ON public.cms_faqs TO service_role;
GRANT ALL ON public.master_data_countries TO service_role;
