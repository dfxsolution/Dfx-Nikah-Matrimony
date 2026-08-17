-- MIGRATION 006: Verification Documents
-- Creates verification document tables for identity verification
-- Depends on: 001_users_and_auth.sql

-- ============================================================================
-- VERIFICATION_DOCUMENTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.verification_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,

  document_type_code VARCHAR(50) NOT NULL
    CHECK (document_type_code IN ('PASSPORT', 'NATIONAL_ID', 'DRIVING_LICENSE')),
  document_number VARCHAR(255),

  front_image_url TEXT NOT NULL,
  back_image_url TEXT,
  selfie_url TEXT NOT NULL,

  status VARCHAR(50) NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'RESUBMIT')),
  verification_level INT DEFAULT 0 CHECK (verification_level >= 0 AND verification_level <= 4),
  liveness_verified BOOLEAN DEFAULT FALSE,

  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP,
  reviewed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,

  rejection_reason_code VARCHAR(100),
  admin_note TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_verification_user_id ON public.verification_documents(user_id);
CREATE INDEX idx_verification_status ON public.verification_documents(status);
CREATE INDEX idx_verification_submitted_at ON public.verification_documents(submitted_at DESC);
CREATE INDEX idx_verification_reviewed_at ON public.verification_documents(reviewed_at) WHERE reviewed_at IS NOT NULL;

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.verification_documents ENABLE ROW LEVEL SECURITY;

-- VERIFICATION_DOCUMENTS: Users view own
CREATE POLICY "Users view own verification"
  ON public.verification_documents FOR SELECT
  USING (user_id = auth.uid());

-- VERIFICATION_DOCUMENTS: Users submit
CREATE POLICY "Users submit verification"
  ON public.verification_documents FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- VERIFICATION_DOCUMENTS: Admins view all
CREATE POLICY "Admins view all verification"
  ON public.verification_documents FOR SELECT
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- VERIFICATION_DOCUMENTS: Admins review/update
CREATE POLICY "Admins review verification"
  ON public.verification_documents FOR UPDATE
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER verification_documents_updated_at_trigger
BEFORE UPDATE ON public.verification_documents
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- GRANTS
-- ============================================================================

-- CHECKPOINT 3B FIX: "Admins review verification" (UPDATE) had no matching
-- grant — admins could not approve/reject documents via PostgREST. Members
-- still cannot UPDATE (no owner-UPDATE policy exists), only admins can via RLS.
GRANT SELECT, INSERT, UPDATE ON public.verification_documents TO authenticated;
GRANT ALL ON public.verification_documents TO service_role;
