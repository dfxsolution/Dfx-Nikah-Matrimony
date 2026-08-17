-- MIGRATION 001: Users and Authentication
-- Creates base user tables and authentication structure
-- Status: SAFE FOR EXECUTION
--
-- NOTE ON id: public.users.id is NOT independently generated. It MUST equal
-- the corresponding auth.users.id (Supabase Auth). The FK below enforces this,
-- and the sync trigger in 20260812001000_auth_sync.sql populates this table
-- automatically on signup. DEFAULT gen_random_uuid() is kept only as a safety
-- net for manual/service-role inserts that explicitly supply no id; normal
-- signups always pass NEW.id from auth.users via the trigger.

-- ============================================================================
-- USERS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
    REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  avatar_url TEXT,

  -- Authentication
  auth_method VARCHAR(50) NOT NULL CHECK (auth_method IN ('EMAIL_PASSWORD', 'GOOGLE', 'APPLE', 'OTP')),
  email_verified_at TIMESTAMP,
  phone_verified_at TIMESTAMP,
  last_login_at TIMESTAMP,
  login_count INT DEFAULT 0,

  -- Status
  account_status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE'
    CHECK (account_status IN ('ACTIVE', 'SUSPENDED', 'DELETED', 'BANNED')),

  -- Soft delete
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMP,

  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  -- Email validation
  CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Indexes on users
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_account_status ON public.users(account_status);
CREATE INDEX idx_users_created_at ON public.users(created_at DESC);
CREATE INDEX idx_users_deleted_at ON public.users(deleted_at) WHERE is_deleted = TRUE;

-- ============================================================================
-- USER_ROLES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL CHECK (role IN ('MEMBER', 'ADMIN', 'SUPER_ADMIN')),
  scope VARCHAR(50) NOT NULL CHECK (scope IN ('MEMBER', 'ADMIN', 'SUPER_ADMIN')),

  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  assigned_by UUID REFERENCES public.users(id) ON DELETE SET NULL,

  UNIQUE(user_id, role, scope)
);

CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_user_roles_role ON public.user_roles(role);

-- ============================================================================
-- HELPER FUNCTION: public.user_has_scope
-- ============================================================================
-- CHECKPOINT 3B FIX (critical): RLS policies across the schema check
-- "does auth.uid() have an ADMIN/SUPER_ADMIN row in user_roles" via a direct
-- EXISTS subquery against public.user_roles. When that check lived inside a
-- policy ON user_roles itself ("Admins view all roles" below), evaluating
-- user_roles' RLS required evaluating that same subquery, which re-applied
-- user_roles' RLS, recursing forever ("infinite recursion detected in policy
-- for relation user_roles" — confirmed via real local Postgres testing).
-- Because every other table's admin-check policy also queries user_roles,
-- the recursion propagated to nearly every table in the schema, not just
-- user_roles.
--
-- Fix: a SECURITY DEFINER function owned by the migration-running role
-- (postgres, which has BYPASSRLS) checks user_roles WITHOUT applying RLS to
-- that internal lookup, breaking the recursion. All admin/super-admin checks
-- across every migration now call this function instead of inlining the
-- EXISTS subquery.
CREATE OR REPLACE FUNCTION public.user_has_scope(check_user_id UUID, allowed_scopes TEXT[])
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
STABLE
LANGUAGE sql
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = check_user_id
    AND scope = ANY(allowed_scopes)
  );
$$;

REVOKE ALL ON FUNCTION public.user_has_scope(UUID, TEXT[]) FROM public;
GRANT EXECUTE ON FUNCTION public.user_has_scope(UUID, TEXT[]) TO authenticated, anon, service_role;

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view own auth record
CREATE POLICY "Users view own auth record"
  ON public.users FOR SELECT
  USING (id = auth.uid());

-- Policy: Admins can view all users
CREATE POLICY "Admins view all users"
  ON public.users FOR SELECT
  USING (public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN']));

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view own roles
CREATE POLICY "Users view own roles"
  ON public.user_roles FOR SELECT
  USING (user_id = auth.uid());

-- Policy: Admins can view all roles
CREATE POLICY "Admins view all roles"
  ON public.user_roles FOR SELECT
  USING (public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN']));

-- ============================================================================
-- TRIGGERS (Timestamp updates)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at_trigger
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Grant permissions to authenticated users
GRANT SELECT ON public.users TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

-- Grant admin permissions
GRANT ALL ON public.users TO service_role;
GRANT ALL ON public.user_roles TO service_role;
