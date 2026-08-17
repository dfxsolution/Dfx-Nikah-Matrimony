-- MIGRATION 007: Subscriptions and Payments
-- Creates subscription plans, subscriptions, and transactions tables
-- Depends on: 001_users_and_auth.sql

-- ============================================================================
-- SUBSCRIPTION_PLANS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,  -- FREE, GOLD, PLATINUM

  price_monthly DECIMAL(10, 2),
  price_yearly DECIMAL(10, 2),
  price_quarterly DECIMAL(10, 2),

  features TEXT[] DEFAULT ARRAY[]::TEXT[],
  max_interests_per_day INT,
  direct_messaging BOOLEAN DEFAULT FALSE,
  profile_boost BOOLEAN DEFAULT FALSE,

  is_active BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_subscription_plans_active ON public.subscription_plans(is_active);
CREATE INDEX idx_subscription_plans_name ON public.subscription_plans(name);

-- ============================================================================
-- SUBSCRIPTIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE RESTRICT,

  billing_cycle VARCHAR(50) NOT NULL CHECK (billing_cycle IN ('MONTHLY', 'QUARTERLY', 'YEARLY')),

  status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'CANCELLED', 'EXPIRED', 'PAUSED')),

  start_date DATE NOT NULL,
  expiry_date DATE,
  renewal_date DATE,

  auto_renew BOOLEAN DEFAULT TRUE,
  is_trial BOOLEAN DEFAULT FALSE,
  trial_ends_at TIMESTAMP,

  cancellation_reason VARCHAR(255),
  cancelled_at TIMESTAMP,
  cancelled_by UUID REFERENCES public.users(id) ON DELETE SET NULL,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_subscriptions_user ON public.subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON public.subscriptions(status);
CREATE INDEX idx_subscriptions_expiry ON public.subscriptions(expiry_date);
CREATE INDEX idx_subscriptions_active ON public.subscriptions(user_id, status) WHERE status = 'ACTIVE';
-- CHECKPOINT 3B FIX: plan_id FK had no index. Real query pattern (admin
-- "subscribers per plan" reporting, joins from subscription_plans) touches
-- this column directly, unlike the other unindexed FKs in this schema which
-- are low-traffic attribution columns (assigned_by, reviewed_by, etc.).
CREATE INDEX idx_subscriptions_plan_id ON public.subscriptions(plan_id);

-- ============================================================================
-- TRANSACTIONS TABLE (IMMUTABLE - Financial Records)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,

  amount DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',

  payment_gateway VARCHAR(50) NOT NULL CHECK (payment_gateway IN ('RAZORPAY', 'STRIPE')),
  gateway_order_id VARCHAR(255),
  gateway_payment_id VARCHAR(255) UNIQUE,
  gateway_transaction_id VARCHAR(255),

  status VARCHAR(50) NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED')),
  error_message TEXT,

  refund_id VARCHAR(255),
  refund_reason VARCHAR(255),
  refund_amount DECIMAL(12, 2),
  refunded_at TIMESTAMP,

  description VARCHAR(500),
  metadata JSONB,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP
);

CREATE INDEX idx_transactions_user ON public.transactions(user_id);
CREATE INDEX idx_transactions_status ON public.transactions(status);
CREATE INDEX idx_transactions_created_at ON public.transactions(created_at DESC);
CREATE INDEX idx_transactions_gateway_payment ON public.transactions(gateway_payment_id);
CREATE INDEX idx_transactions_subscription ON public.transactions(subscription_id);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- SUBSCRIPTION_PLANS: Public read (for pricing page)
CREATE POLICY "Anyone view plans"
  ON public.subscription_plans FOR SELECT
  USING (is_active = TRUE);

-- SUBSCRIPTIONS: Users view own
CREATE POLICY "Users view own subscription"
  ON public.subscriptions FOR SELECT
  USING (user_id = auth.uid());

-- SUBSCRIPTIONS: Admins view all
CREATE POLICY "Admins view all subscriptions"
  ON public.subscriptions FOR SELECT
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- SUBSCRIPTIONS: Admins update
CREATE POLICY "Admins update subscriptions"
  ON public.subscriptions FOR UPDATE
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- TRANSACTIONS: Admins view only (no user view)
CREATE POLICY "Admins view transactions"
  ON public.transactions FOR SELECT
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- TRANSACTIONS: Service role only (backend creates)
CREATE POLICY "Service role manages transactions"
  ON public.transactions FOR ALL
  USING (current_setting('role') = 'service_role');

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER subscription_plans_updated_at_trigger
BEFORE UPDATE ON public.subscription_plans
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER subscriptions_updated_at_trigger
BEFORE UPDATE ON public.subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- GRANTS
-- ============================================================================

GRANT SELECT ON public.subscription_plans TO anon, authenticated;
-- CHECKPOINT 3B FIX: "Admins update subscriptions" (UPDATE) had no matching
-- grant — admins could not update subscription status via PostgREST.
GRANT SELECT, UPDATE ON public.subscriptions TO authenticated;
-- CHECKPOINT 3B FIX: table had no GRANT at all to `authenticated`, so the
-- "Admins view transactions" RLS policy was unreachable via PostgREST for
-- admin users — Postgres checks table-level privileges before RLS is even
-- consulted. RLS still restricts actual row visibility to admin/super_admin
-- scope; members get 0 rows since there is no owner-SELECT policy on this
-- table by design (transactions are never member-readable directly).
GRANT SELECT ON public.transactions TO authenticated;

GRANT ALL ON public.subscription_plans TO service_role;
GRANT ALL ON public.subscriptions TO service_role;
GRANT ALL ON public.transactions TO service_role;
