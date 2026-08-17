-- MIGRATION: Cross-user subscription-status visibility (Checkpoint 4G)
--
-- Real gap found while wiring Profile/Matching's `isPremium` (previously a
-- hardcoded false placeholder, Checkpoints 4B/4C) to real subscription data:
-- `subscriptions` only had "Users view own subscription" and "Admins view
-- all subscriptions" — a member's own RLS-scoped client could not read
-- ANY other member's subscription row, so there was no way to compute the
-- premium badge shown on someone else's profile/match card without either
-- (a) a service-role read (too broad, exposes billing/cancellation columns
-- unnecessarily) or (b) this narrow policy.
--
-- Same pattern as migration 20260812002200 (verification-status visibility
-- for the isVerified badge): grants ROW visibility only, reusing the
-- existing is_profile_visible_to() helper. Column-level restriction is
-- enforced at the application layer — see
-- backend/src/repositories/subscription.repository.ts's
-- findEntitlementForUsers(), which projects only user_id/status/expiry_date
-- for another user's row, never plan_id/billing_cycle/cancellation_reason/
-- cancelled_by/auto_renew.
CREATE POLICY "Members view subscription status of visible profiles"
  ON public.subscriptions FOR SELECT
  USING (public.is_profile_visible_to(auth.uid(), subscriptions.user_id));
