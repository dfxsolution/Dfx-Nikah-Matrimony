# CHECKPOINT 4B — Profiles Module

## Pre-coding audit findings (fixed)
Comparing `docs/API-REQUIREMENTS.md`, the actual frontend forms (`src/features/profile-forms/schemas/index.ts`), and the validated DB schema found 2 real conflicts + 1 gap, fixed via `20260812001300_profile_field_alignment.sql` (additive-only):
1. `profile_visibility` CHECK too narrow vs. frontend's enum — widened to include `public`, `matches_only`.
2. `photo_visibility` CHECK too narrow vs. frontend's enum — widened to include `public`, `request`.
3. 7 frontend-collected fields had no DB column: `complexion`, `income_band`, `family_type`, `father_occupation`, `mother_occupation`, `siblings_count`, `diet` — added as nullable columns.

## Bug found via live testing (not caught by static review)
`user_profiles` had no INSERT policy and no INSERT grant at all — a member had no way to create their own profile row. Fixed via `20260812001400_user_profiles_insert_policy.sql` (owner-scoped INSERT policy + grant), symmetric with how `profile_photos`/`user_preferences` already work.

## Endpoints implemented (exactly PROFILE.001–006, nothing invented)
GET `/profile/me`, GET `/profile/{id}`, PATCH `/profile/{section}` (8 sections), POST `/profile/photos/upload`, DELETE `/profile/photos/{photoId}`, POST `/profile/photos/{photoId}/primary`.

## Design decisions
- Ownership is structural, not re-checked: every route derives the target user from `req.authUser.id` (JWT-verified), never from a request parameter. There is no way to pass another user's id into any mutating endpoint.
- Profile creation requires the `basic` section first (gender/date_of_birth are NOT NULL) — enforced server-side, matches the frontend's own onboarding step order.
- `completionScore` is always server-computed from the full row, never accepted from the client.
- Photos: private bucket, signed URLs (1h expiry) returned to the owner. No thumbnail pipeline exists yet — `thumbnailUrl` intentionally equals the full-size signed URL (documented simplification).
- `isPremium` hardcoded `false` (Subscriptions checkpoint will wire this). `isVerified` currently reflects email confirmation, not identity verification (Verification checkpoint will refine this — documented, not assumed).

## Known, documented limitation
`profile_visibility='public'` and `'matches_only'` are now valid at the DB layer but RLS's "Members view approved profiles" policy still only recognizes `'members'`. Confirmed via live test: an approved profile set to `'public'` is still invisible to another member; the same profile set to `'members'` is visible. This is intentionally left as a fail-closed gap — implementing real `public`/`matches_only` semantics requires capabilities (anon exposure rules, `matches` table joins) that belong to the Matching checkpoint, not this one.

## Test results
29/29 automated tests pass (19 auth + 10 profile), all against real local Supabase, no mocks. Manual curl verification additionally covered: profile creation ordering, enum widening, real photo upload/delete/set-primary via Supabase Storage, cross-user photo access denial, and the visibility limitation above.
