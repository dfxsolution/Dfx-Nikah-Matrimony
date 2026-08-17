-- MIGRATION: Admin member directory view (Checkpoint 4H, ADM.001/002)
--
-- Real gap: ADM.001 (list members, filterable by gender/status/tier/search,
-- paginated) needs data spread across users/user_profiles/subscriptions/
-- subscription_plans/verification_documents. Without a single queryable
-- relation, filtering+pagination+total-count across those tables from the
-- application layer would either be N+1 or produce an inaccurate `total`
-- once cross-table filters (gender, tier) are applied. A read-only VIEW is
-- the smallest, least invasive fix — it is NOT a new table, stores nothing,
-- and (per Postgres RLS semantics) is evaluated using the QUERYING role's
-- privileges against the underlying tables, not the view owner's — so every
-- existing policy ("Admins view all users", "Admins view all profiles",
-- "Admins view all subscriptions", "Admins view all verification") still
-- applies exactly as before. A plain member querying this view sees only
-- their own row (their own users/user_profiles row via "Users view own
-- auth record" / "Users view own profile" — never another member's).
--
-- Purpose-specific projection (instruction #10): exposes ONLY the columns
-- ADM.001/002's documented response actually needs. Deliberately excludes
-- auth_method, phone_verified_at, is_deleted/deleted_at, and every
-- verification_documents column beyond `status` (never document_number,
-- image urls, admin_note) and every subscriptions column beyond the
-- resolved plan name + subscription status (never billing_cycle,
-- cancellation_reason, cancelled_by).
--
-- "Tier" and "verification status" reflect the user's LATEST subscription/
-- verification row (DISTINCT ON ... ORDER BY created_at/submitted_at DESC),
-- matching the same "most recent row wins" convention already used by
-- subscription.repository.ts's findLatestOwnSubscription().
-- CRITICAL: security_invoker = true. Without this, a plain view in Postgres
-- defaults to executing with the VIEW OWNER's permissions (the migration
-- runs as a superuser/BYPASSRLS role) — meaning RLS would be silently
-- SKIPPED for every underlying table for EVERY caller, turning this into an
-- unintentional full-table read for any authenticated user. security_invoker
-- makes the view evaluate privileges and RLS as the QUERYING role, which is
-- the entire point of this migration (see the header comment above).
CREATE OR REPLACE VIEW public.admin_member_directory
WITH (security_invoker = true) AS
SELECT
  u.id,
  u.email,
  u.first_name,
  u.last_name,
  u.phone,
  u.account_status,
  u.created_at,
  p.gender,
  p.date_of_birth,
  p.city,
  p.country,
  p.profession,
  p.education_level,
  latest_sub.plan_name,
  latest_sub.subscription_status,
  latest_verif.verification_status
FROM public.users u
LEFT JOIN public.user_profiles p ON p.user_id = u.id
LEFT JOIN LATERAL (
  SELECT sp.name AS plan_name, s.status AS subscription_status
  FROM public.subscriptions s
  JOIN public.subscription_plans sp ON sp.id = s.plan_id
  WHERE s.user_id = u.id
  ORDER BY s.created_at DESC
  LIMIT 1
) latest_sub ON TRUE
LEFT JOIN LATERAL (
  SELECT vd.status AS verification_status
  FROM public.verification_documents vd
  WHERE vd.user_id = u.id
  LIMIT 1 -- verification_documents has UNIQUE(user_id) — at most one row anyway
) latest_verif ON TRUE;

GRANT SELECT ON public.admin_member_directory TO authenticated;
