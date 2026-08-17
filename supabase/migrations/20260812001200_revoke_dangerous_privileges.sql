-- MIGRATION 012: Revoke Dangerous Default Privileges
-- CHECKPOINT 3B CRITICAL FIX — found via real local behavioral testing, not
-- static review.
--
-- ISSUE: Postgres/Supabase's schema-level default privileges grant TRUNCATE,
-- REFERENCES, and TRIGGER on every public table to `authenticated` and
-- `anon` automatically, independent of anything in migrations 001-011.
-- TRUNCATE is the critical one: **TRUNCATE bypasses Row-Level Security
-- entirely** — it is not a DML statement RLS policies apply to. Confirmed
-- against the real local database: a plain MEMBER (authenticated role, no
-- special scope) could execute `TRUNCATE public.audit_logs;` and
-- `TRUNCATE public.transactions;` successfully, which would silently
-- destroy the entire audit trail and financial transaction history —
-- directly contradicting the "audit logs immutable" and "transactions are
-- financial records, never deleted" requirements. This exposure exists on
-- ALL 19 tables, not just those two.
--
-- FIX: revoke TRUNCATE, REFERENCES, and TRIGGER from `anon` and
-- `authenticated` on every table in the public schema, and set default
-- privileges so any table added by a future migration is safe by default
-- too. None of these three privileges are legitimately needed by an API
-- client (web/mobile/admin) — only SELECT/INSERT/UPDATE/DELETE, explicitly
-- granted per-table in migrations 001-011 and gated by RLS, are needed.
-- service_role is untouched (already has ALL via earlier GRANT ALL
-- statements, and BYPASSRLS besides).

REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM authenticated, anon;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE TRUNCATE, REFERENCES, TRIGGER ON TABLES FROM authenticated, anon;

-- Sanity-verifying query (informational, safe to run repeatedly):
-- SELECT table_name, string_agg(privilege_type, ', ') FROM information_schema.role_table_grants
-- WHERE table_schema='public' AND grantee='authenticated' GROUP BY table_name ORDER BY table_name;
-- Expected: only SELECT/INSERT/UPDATE/DELETE combinations matching each
-- table's approved RLS design — no TRUNCATE/REFERENCES/TRIGGER anywhere.
