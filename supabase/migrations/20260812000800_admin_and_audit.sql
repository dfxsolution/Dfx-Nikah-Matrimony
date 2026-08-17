-- MIGRATION 008: Admin Users and Audit Logs
-- Creates admin user management and audit logging tables
-- Depends on: 001_users_and_auth.sql

-- ============================================================================
-- ADMIN_USERS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,

  admin_role VARCHAR(100) NOT NULL CHECK (admin_role IN (
    'SUPER_ADMIN', 'PLATFORM_ADMIN', 'OPERATIONS_ADMIN', 'VERIFICATION_TEAM',
    'TRUST_SAFETY_MODERATOR', 'CUSTOMER_SUPPORT', 'FINANCE_ADMIN',
    'MARKETING_ADMIN', 'CMS_MANAGER', 'ANALYTICS_ADMIN', 'READ_ONLY_ADMIN'
  )),
  admin_title VARCHAR(255),

  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  assigned_by UUID REFERENCES public.users(id) ON DELETE SET NULL,

  is_active BOOLEAN DEFAULT TRUE,
  last_active_at TIMESTAMP,

  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_users_user_id ON public.admin_users(user_id);
CREATE INDEX idx_admin_users_role ON public.admin_users(admin_role);
CREATE INDEX idx_admin_users_is_active ON public.admin_users(is_active);

-- ============================================================================
-- AUDIT_LOGS TABLE (IMMUTABLE - Append-only)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.users(id) ON DELETE SET NULL,

  action VARCHAR(100) NOT NULL CHECK (action IN (
    'LOGIN', 'LOGOUT', 'CREATE_USER', 'UPDATE_USER', 'DELETE_USER',
    'UPDATE_PROFILE', 'APPROVE_VERIFICATION', 'REJECT_VERIFICATION',
    'PROCESS_PAYMENT', 'REFUND_PAYMENT', 'UPDATE_SUBSCRIPTION',
    'BLOCK_USER', 'UNBLOCK_USER', 'APPROVE_PROFILE', 'REJECT_PROFILE',
    'CREATE_ADMIN', 'UPDATE_ADMIN', 'DELETE_ADMIN'
  )),
  entity_type VARCHAR(100),
  entity_id VARCHAR(255),

  old_value JSONB,
  new_value JSONB,

  ip_address VARCHAR(45),
  user_agent VARCHAR(500),
  request_path VARCHAR(500),

  status VARCHAR(50),
  error_message TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_admin ON public.audit_logs(admin_id, created_at DESC);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id, created_at DESC);
CREATE INDEX idx_audit_logs_action ON public.audit_logs(action, created_at DESC);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ADMIN_USERS: Admins view
CREATE POLICY "Admins view admin users"
  ON public.admin_users FOR SELECT
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- ADMIN_USERS: Super admin only for modification
CREATE POLICY "Super admin manages admin users"
  ON public.admin_users FOR ALL
  USING (
    public.user_has_scope(auth.uid(), ARRAY['SUPER_ADMIN'])
  );

-- AUDIT_LOGS: Admins view
CREATE POLICY "Admins view audit logs"
  ON public.audit_logs FOR SELECT
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- AUDIT_LOGS: Service role only for inserts (append-only)
CREATE POLICY "Service role logs audit events"
  ON public.audit_logs FOR INSERT
  WITH CHECK (current_setting('role') = 'service_role');

-- ============================================================================
-- GRANTS
-- ============================================================================

-- CHECKPOINT 3B FIX: "Super admin manages admin users" (ALL) had no matching
-- INSERT/UPDATE/DELETE grant — even a super_admin could not create/modify
-- admin_users rows via PostgREST. Regular admins remain blocked (no grant
-- would help them anyway; RLS still restricts mutation to SUPER_ADMIN scope).
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_users TO authenticated;
GRANT SELECT ON public.audit_logs TO authenticated;

GRANT ALL ON public.admin_users TO service_role;
GRANT ALL ON public.audit_logs TO service_role;
