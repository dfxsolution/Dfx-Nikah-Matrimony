-- MIGRATION 010: Auth Synchronization (auth.users -> public.users)
-- Fixes Checkpoint 3 blocker: no mechanism existed to populate public.users
-- when a Supabase Auth user signs up, so auth.uid() never matched any row
-- and every RLS policy silently returned zero rows for real users.
-- Depends on: 20260812000100_users_and_auth.sql
--
-- DESIGN (documented per requirement, see report for rationale):
--   - Supabase Auth (auth.users, GoTrue) remains the ONLY authentication
--     authority. This migration does not touch passwords, sessions, or JWTs.
--   - A trigger on auth.users (AFTER INSERT) calls a SECURITY DEFINER
--     function that inserts the mirror row into public.users using the SAME
--     id (NEW.id), so auth.uid() = public.users.id always holds for RLS.
--   - SECURITY DEFINER is required because the trigger fires as part of the
--     Auth signup flow (executed by the `supabase_auth_admin`/service
--     context), which does not have INSERT privilege on public.users under
--     normal RLS-restricted grants. The function runs with the privileges of
--     its owner (postgres), bypassing RLS for this one controlled insert.
--   - `ON CONFLICT (id) DO NOTHING` makes the insert idempotent: if the
--     trigger fires twice for the same id (retries, replays) no duplicate
--     row is created and no error is raised.
--   - Provider mapping derives auth_method from Supabase's
--     raw_app_meta_data->>'provider' so OAuth vs email signups are recorded
--     correctly without a second auth system.
--   - Deletion is handled by the FK added in migration 001
--     (public.users.id REFERENCES auth.users(id) ON DELETE CASCADE) — no
--     separate delete trigger is needed.
--   - Failure handling: if the insert fails for a reason other than a
--     conflict (e.g. a future NOT NULL column with no default), the
--     exception is logged via RAISE WARNING and re-raised, so a broken
--     mirror insert fails the signup loudly rather than leaving an
--     authenticated user with no usable application record.

-- ============================================================================
-- FUNCTION: handle_new_auth_user
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_auth_method VARCHAR(50);
BEGIN
  v_auth_method := CASE COALESCE(NEW.raw_app_meta_data->>'provider', 'email')
    WHEN 'google' THEN 'GOOGLE'
    WHEN 'apple' THEN 'APPLE'
    WHEN 'phone' THEN 'OTP'
    ELSE 'EMAIL_PASSWORD'
  END;

  BEGIN
    INSERT INTO public.users (
      id, email, first_name, last_name, phone,
      auth_method, email_verified_at, phone_verified_at,
      created_at, updated_at
    )
    VALUES (
      NEW.id,
      NEW.email,
      NEW.raw_user_meta_data->>'first_name',
      NEW.raw_user_meta_data->>'last_name',
      NEW.phone,
      v_auth_method,
      NEW.email_confirmed_at,
      NEW.phone_confirmed_at,
      COALESCE(NEW.created_at, CURRENT_TIMESTAMP),
      COALESCE(NEW.created_at, CURRENT_TIMESTAMP)
    )
    ON CONFLICT (id) DO NOTHING;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'handle_new_auth_user failed for auth.users.id=%: %', NEW.id, SQLERRM;
    RAISE;
  END;

  RETURN NEW;
END;
$$;

-- ============================================================================
-- TRIGGER: fires after every Supabase Auth signup
-- ============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_auth_user();

-- ============================================================================
-- OPTIONAL: keep email_verified_at in sync if a user confirms email later
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_auth_user_email_confirmed()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.email_confirmed_at IS DISTINCT FROM OLD.email_confirmed_at THEN
    UPDATE public.users
    SET email_verified_at = NEW.email_confirmed_at,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_email_confirmed ON auth.users;

CREATE TRIGGER on_auth_user_email_confirmed
AFTER UPDATE ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_auth_user_email_confirmed();

-- ============================================================================
-- GRANTS
-- ============================================================================

-- Functions run as SECURITY DEFINER (owner privileges); no extra grants to
-- authenticated/anon are needed or wanted for these functions.
