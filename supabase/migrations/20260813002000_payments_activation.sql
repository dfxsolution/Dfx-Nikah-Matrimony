-- MIGRATION: Payment-driven subscription activation (Checkpoint 4I)
--
-- Two additive changes, both fixing gaps explicitly flagged in the
-- Checkpoint 4G report rather than invented fresh here:

-- ----------------------------------------------------------------------------
-- 1) One ACTIVE subscription per user, enforced at the DB layer.
-- ----------------------------------------------------------------------------
-- 4G's remaining-risks section flagged: "subscriptions has no UNIQUE
-- constraint preventing a user from ever accumulating multiple rows... once
-- Payments creates real rows, revisit whether multiple simultaneous
-- non-terminal rows per user should be constrained." This is that revisit:
-- a partial unique index is the natural DB-level backstop against two
-- concurrent payment confirmations/webhooks both activating a subscription
-- for the same user (the activation function below also checks explicitly,
-- but this index is what makes double-activation impossible even under a
-- true race, the same defense-in-depth pattern already used for
-- Interests/Verification's UNIQUE constraints).
CREATE UNIQUE INDEX subscriptions_one_active_per_user
  ON public.subscriptions (user_id)
  WHERE status = 'ACTIVE';

-- ----------------------------------------------------------------------------
-- 2) activate_subscription_from_payment() — the atomic transaction+
--    subscription state change described in instruction #10 ("Database
--    Transaction"). A single Postgres function body is already one implicit
--    transaction; SELECT ... FOR UPDATE takes a row lock so a confirm-payment
--    call and a webhook call racing on the SAME transaction serialize instead
--    of double-activating. Idempotent by construction: if the transaction is
--    already SUCCESS, it returns the existing result instead of creating a
--    second subscription.
--
-- Deliberately takes ONLY (transaction_id, gateway_payment_id) as input —
-- every other fact used (user_id, plan_id, billing_cycle) is read from the
-- transactions row itself, which was written server-side at order-creation
-- time from the authenticated user's own JWT and the validated plan — never
-- from a parameter this function trusts blindly.
--
-- SECURITY DEFINER + narrow EXECUTE grant (service_role only, see GRANTs
-- below): this function creates financial/subscription state, so it must
-- not be callable by `authenticated`/`anon` at all — every caller in the
-- Payments module already established (via requireAuth or the webhook's own
-- signature check) that it is either the owning user or a verified Razorpay
-- callback before ever reaching this function.
CREATE OR REPLACE FUNCTION public.activate_subscription_from_payment(
  p_transaction_id UUID,
  p_gateway_payment_id VARCHAR
)
RETURNS TABLE(transaction_id UUID, subscription_id UUID, already_processed BOOLEAN)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_txn RECORD;
  v_plan_id UUID;
  v_billing_cycle VARCHAR;
  v_interval INTERVAL;
  v_new_sub_id UUID;
BEGIN
  SELECT * INTO v_txn FROM public.transactions WHERE id = p_transaction_id FOR UPDATE;

  IF v_txn IS NULL THEN
    RAISE EXCEPTION 'transaction_not_found';
  END IF;

  IF v_txn.status = 'SUCCESS' THEN
    -- Idempotent no-op: a duplicate webhook or a confirm-call racing a
    -- webhook that already won. Returns the SAME subscription id, never a
    -- second one.
    RETURN QUERY SELECT v_txn.id, v_txn.subscription_id, TRUE;
    RETURN;
  END IF;

  IF v_txn.status <> 'PENDING' THEN
    RAISE EXCEPTION 'transaction_not_pending';
  END IF;

  v_plan_id := (v_txn.metadata ->> 'planId')::UUID;
  v_billing_cycle := v_txn.metadata ->> 'billingCycle';

  v_interval := CASE v_billing_cycle
    WHEN 'MONTHLY' THEN INTERVAL '1 month'
    WHEN 'QUARTERLY' THEN INTERVAL '3 months'
    WHEN 'YEARLY' THEN INTERVAL '1 year'
    ELSE INTERVAL '1 month'
  END;

  INSERT INTO public.subscriptions (user_id, plan_id, billing_cycle, status, start_date, expiry_date, renewal_date, auto_renew)
  VALUES (v_txn.user_id, v_plan_id, v_billing_cycle, 'ACTIVE', CURRENT_DATE, (CURRENT_DATE + v_interval)::DATE, (CURRENT_DATE + v_interval)::DATE, TRUE)
  RETURNING id INTO v_new_sub_id;
  -- If the user somehow already has another ACTIVE row, the partial unique
  -- index above raises here and the whole function (one transaction) rolls
  -- back — no half-activated state, no orphaned SUCCESS transaction pointing
  -- at a subscription that was never created.

  UPDATE public.transactions
  SET status = 'SUCCESS', gateway_payment_id = p_gateway_payment_id, subscription_id = v_new_sub_id, completed_at = CURRENT_TIMESTAMP
  WHERE id = p_transaction_id;

  RETURN QUERY SELECT p_transaction_id, v_new_sub_id, FALSE;
END;
$$;

REVOKE ALL ON FUNCTION public.activate_subscription_from_payment(UUID, VARCHAR) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.activate_subscription_from_payment(UUID, VARCHAR) TO service_role;
