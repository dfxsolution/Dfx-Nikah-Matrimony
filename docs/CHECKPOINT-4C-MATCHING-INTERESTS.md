# CHECKPOINT 4C — Matching + Interests

## Pre-coding audit — real discrepancies found and how they were resolved
1. **INTEREST.002's documented response requires `conversationId`** — Messaging is out of scope. Implemented fully; returns `conversationId: null`, documented as deferred.
2. **INTEREST.005 (shortlist) had zero DB backing.** Added `interests.is_shortlisted` (additive migration `20260812001500`).
3. **A `BLOCKED` interest status exists at the DB layer with no documented endpoint to create one.** Not implemented — flagged for whoever owns Trust & Safety.
4. **The `matches` table ≠ "a match".** It's an empty candidate/discovery table with no algorithm populating it. "Match" in product terms = `interests.status = 'ACCEPTED'` on the single request row. Documented explicitly to avoid re-litigation.
5. **No AI/compatibility engine exists.** Implemented a clearly-labeled placeholder heuristic (base 30 + same-sect 30 + same-practice 20 + age-within-5-years 20), isolated in one function, explicitly not claimed as AI.
6. **Gender filter defaults to "opposite of caller's own gender"** — Preferences domain not built yet.
7. **`sortBy=newest` corrected** to sort by `created_at DESC` (the mock sorted by age, which reads as a placeholder bug, not intent).
8. **`verifiedOnly` implemented** against `users.email_verified_at`; `premiumOnly`/`onlineOnly` accepted but documented no-ops (Subscriptions/presence-tracking don't exist yet).
9. **`user_profiles` had no city/country column at all**, and neither do the frontend's profile-edit forms — MATCH.001's `location` filter had zero backing anywhere. Added nullable columns (migration `20260812001600`); frontend-forms gap flagged as a follow-up, not fixed.
10. **The frontend has a real, wired withdraw-interest flow** (`useMatchActions.ts`) with no corresponding documented endpoint. Added `DELETE /interests/{id}/withdraw`, flagged explicitly as an addition beyond the documented inventory.

## Real bugs found via design/live-testing (not caught by static review)
- **No RLS policy allowed the sender to update their own interest** — withdraw would have been impossible. Fixed (migration `20260812001700`).
- **A pre-existing, previously-undetected bug in the original `profile_photos` visibility policy** (Checkpoint 3B never caught it — testing there only exercised owner access): compared `user_profiles.id` (that table's own PK) to `profile_photos.user_id`, which are never equal. Other members' approved photos have never actually been visible through it. Fixed in migration `20260812001800`.
- **`users` table RLS never allowed reading another visible member's name** — the feed couldn't display candidate names at all. Fixed with a `is_profile_visible_to()` helper function reused across `user_profiles`, `profile_photos`, and `users` policies (migration `20260812001800`).
- **A true concurrency gap**: the app-level duplicate-interest check has a race window; fixed by catching the DB's UNIQUE-constraint violation (Postgres code `23505`) and translating it to a clean 409 instead of a raw 500. Verified with a genuine `Promise.all` concurrent test (8 simultaneous sends → exactly 1 success, 7 clean conflicts).

## Profile visibility — now fully resolved (closes the Checkpoint 4B deferral)
- `members`/`public`: any authenticated member can see it (RLS).
- `matches_only`: visible only with an `ACCEPTED` interest between viewer and target — enforced by `is_profile_visible_to()` in the database, never trusted from the client. Verified live: invisible before an accepted interest exists, visible immediately after.
- `hidden`: unchanged, owner/admin only.
- No anon-reachable route exists for any profile endpoint today (both PROFILE.002 and MATCH.003 require a bearer token per the docs) — the "public" design is forward-compatible with a future anon route, not itself exposing one.

## Endpoints implemented
Matching: `GET /matches/feed`, `GET /matches/recommendations`, `GET /matches/{id}`.
Interests: `POST /interests/send`, `POST /interests/{id}/accept`, `DELETE /interests/{id}/reject`, `DELETE /interests/{id}/withdraw` (addition, see above), `POST /interests/{id}/shortlist`, `GET /relationships/{userId}`.

## Business rules implemented (all explicitly documented in code comments)
- Reverse-direction PENDING interest → sending in the other direction auto-resolves as mutual ACCEPTED on the existing row (no second row ever created).
- Re-sending after REJECTED/WITHDRAWN reuses the same row (UNIQUE constraint requires an UPDATE, not a second INSERT).
- Sending requires the target's profile to currently be visible to the caller (DB-enforced via the same RLS as the feed) — "you can only interest someone you can discover."
- Withdraw only permitted while PENDING; accept/reject only by the recipient; withdraw/shortlist only by the sender.
- Already-`ACCEPTED` partners are excluded from the discovery feed (feed is for finding new people).

## Database changes (6 migrations, all additive, all reset+relinted+retested)
`20260812001500` (shortlist column), `20260812001600` (profile location columns), `20260812001700` (sender-withdraw policy), `20260812001800` (visibility semantics + `is_profile_visible_to()` helper + the photo-policy bug fix + the users-table read policy).

## Security / RLS testing
Live-tested: MEMBER cannot access/modify another MEMBER's interest (cross-user attack test → 404, no existence leak); cannot fabricate a match (no client-writable path exists — `matches` table stays service-role-only, untouched); cannot approve their own interest on behalf of the other party (sender attempting self-accept → 403); ANON blocked everywhere (401 via `requireAuth`). Checkpoint 3B's 10/10 pgTAP suite re-verified after every migration in this checkpoint.

## Automated test results
**53/53 pass** (19 auth + 10 profile + 12 matching + 12 interests), all against real local Supabase, including a genuine concurrent race test.

## Performance / index findings
`EXPLAIN` on the primary feed filter (`is_profile_approved AND gender = ...`) currently plans a sequential scan — correct and expected at the tiny local data volume (Postgres's planner rightly avoids an index on a handful of rows). Existing single-column indexes (`idx_user_profiles_gender`, `idx_user_profiles_approval`) are already positioned on the right columns for when real data volume arrives. **Recommendation, not added**: a composite partial index `(gender, is_profile_approved) WHERE is_deleted = false` once real data volume exists — not added now since current evidence doesn't justify it (avoiding a speculative index per instruction).

## Frontend compatibility findings
- `matchesService.getFeed`'s mock `sortBy=newest` sorts by age, not creation time — implemented the plain-meaning interpretation instead, flagged above.
- `location` filter/display has no source of truth in either the DB or the frontend forms — partially fixed at the DB layer only.
- Frontend's local-only `blockProfile`/`isBlocked` state (interaction store) has no backend equivalent — out of scope, flagged.
