-- MIGRATION 018: Profile Visibility Semantics (Checkpoint 4C)
--
-- Resolves the Checkpoint 4B "known, documented limitation": profile_visibility
-- accepted 'public'/'matches_only' at the DB layer (migration 20260812001300)
-- but no RLS policy recognized anything besides 'members'. This migration
-- makes the DATABASE the source of truth for both remaining states — never
-- trusting a client-supplied "is this a match" flag.
--
-- 'public' is treated as a superset of 'members' visibility — any
-- authenticated member can see it. (No anon-reachable route currently
-- exists — both PROFILE.002 and MATCH.003 require a bearer token per
-- docs/API-REQUIREMENTS.md — so true anonymous HTTP access is not wired to
-- anything yet; this is forward-compatible with that if added later, but
-- does not itself expose a new anon endpoint.)
--
-- 'matches_only' is visible ONLY to a caller who has an ACCEPTED interests
-- row with that profile's owner, in either direction — checked entirely in
-- the database, never re-implemented as the source of truth in application
-- code.
--
-- HELPER FUNCTION: public.is_profile_visible_to(viewer, target) centralizes
-- this logic (SECURITY DEFINER, bypasses RLS internally to avoid the same
-- class of self-referential-policy recursion risk fixed in Checkpoint 3B —
-- though this function only reads interests/user_profiles, neither of
-- which its own definition creates a cycle through). Reused by the new
-- `users` table policy below: the Matching feed needs each candidate's
-- first_name/last_name to display a name, but `users` RLS only ever allowed
-- reading your OWN row — a member could see someone's profile via
-- user_profiles but not their name via users. RLS controls which ROWS are
-- visible, not which columns; the application still only ever SELECTs
-- id/first_name/last_name/email_verified_at in this cross-user context —
-- email/phone/auth_method remain effectively private because the code
-- never requests them for anyone but the owner, matching the same pattern
-- already used for the Profile module's public-profile email suppression.
--
-- Depends on: 20260812000100 (users), 20260812000200 (user_profiles),
-- 20260812000300 (interests)

CREATE OR REPLACE FUNCTION public.is_profile_visible_to(viewer_id UUID, target_id UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
STABLE
LANGUAGE sql
AS $$
  SELECT (viewer_id = target_id) OR EXISTS (
    SELECT 1 FROM public.user_profiles p
    WHERE p.user_id = target_id
    AND p.is_profile_approved = TRUE
    AND p.is_deleted = FALSE
    AND (
      p.profile_visibility IN ('members', 'public')
      OR (
        p.profile_visibility = 'matches_only'
        AND EXISTS (
          SELECT 1 FROM public.interests i
          WHERE i.status = 'ACCEPTED'
          AND (
            (i.from_user_id = viewer_id AND i.to_user_id = target_id)
            OR (i.to_user_id = viewer_id AND i.from_user_id = target_id)
          )
        )
      )
    )
  );
$$;

REVOKE ALL ON FUNCTION public.is_profile_visible_to(UUID, UUID) FROM public;
GRANT EXECUTE ON FUNCTION public.is_profile_visible_to(UUID, UUID) TO authenticated, anon, service_role;

DROP POLICY IF EXISTS "Members view approved profiles" ON public.user_profiles;
CREATE POLICY "Members view approved profiles"
  ON public.user_profiles FOR SELECT
  USING (
    is_profile_approved = TRUE
    AND is_deleted = FALSE
    AND profile_visibility IN ('members', 'public')
  );

CREATE POLICY "Matched users view matches_only profiles"
  ON public.user_profiles FOR SELECT
  USING (public.is_profile_visible_to(auth.uid(), user_profiles.user_id) AND profile_visibility = 'matches_only');

-- users table: allow reading a visible-to-you profile owner's basic row
-- (the app only ever projects id/first_name/last_name/email_verified_at
-- here — see comment above).
CREATE POLICY "Members view users behind visible profiles"
  ON public.users FOR SELECT
  USING (public.is_profile_visible_to(auth.uid(), users.id));

-- ============================================================================
-- BUG FIX (pre-existing, found while wiring the Matching feed's photo
-- display): the original "Members view approved photos" policy compared
-- user_profiles.id (that table's own primary key) to profile_photos.user_id
-- (a users.id foreign key) — these two UUID spaces are never equal, so this
-- policy has been silently unreachable since Checkpoint 3B. Other members'
-- approved photos have never actually been visible through it. Checkpoint
-- 3B's testing never caught this because it only exercised owner access
-- ("Users manage own photos", which correctly uses user_id = auth.uid()
-- and was never broken). Corrected to use the same visibility helper as
-- the profile itself, extended to the photo_visibility states: 'members'
-- and 'public' behave like the profile-level rule; 'matches_only' requires
-- an ACCEPTED interest; 'hidden' and 'request' are NOT auto-visible
-- (fail-closed — 'request' implies an explicit access-grant flow that does
-- not exist yet, so it defaults to not visible rather than assumed open).
-- ============================================================================

DROP POLICY IF EXISTS "Members view approved photos" ON public.profile_photos;
CREATE POLICY "Members view approved photos"
  ON public.profile_photos FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles p
      WHERE p.user_id = profile_photos.user_id
      AND p.is_profile_approved = TRUE
      AND p.is_deleted = FALSE
      AND (
        p.photo_visibility IN ('members', 'public')
        OR (
          p.photo_visibility = 'matches_only'
          AND EXISTS (
            SELECT 1 FROM public.interests i
            WHERE i.status = 'ACCEPTED'
            AND (
              (i.from_user_id = auth.uid() AND i.to_user_id = profile_photos.user_id)
              OR (i.to_user_id = auth.uid() AND i.from_user_id = profile_photos.user_id)
            )
          )
        )
      )
    )
  );
