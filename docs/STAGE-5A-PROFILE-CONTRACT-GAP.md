# Stage 5A — Profile Contract Gap Investigation

Investigation only. No backend, migration, or frontend code was modified to produce this document.

## 1. Photo ID gap

Confirmed by re-reading the frozen implementation (`backend/src/modules/profile/profile.controller.ts`, `profile.service.ts`, `profile.mapper.ts`, `profile.types.ts`):

- `profileService.uploadPhoto()` **already computes and returns** a full `PhotoResponse` object: `{ id: photo.id, url, thumbnailUrl, isPrimary: photo.is_primary }` (`profile.service.ts:159-167`).
- `profile.controller.ts`'s `uploadPhoto` handler **discards** `id`/`isPrimary` before responding: `sendSuccess(res, 'Photo uploaded', { url: photo.url, thumbnailUrl: photo.thumbnailUrl }, 201)` (line 49).
- `profile.mapper.ts::toProfileResponse()` types `photos` as `string[]` (bare URLs), and `profile.service.ts::getMyProfile()`/`getPublicProfile()` build that array via `photoRows.map(p => buildPhotoUrls(...))` — a `Promise<string>` per photo, never carrying `id`.
- Net effect: the id is computed and known at every point in the service layer, but is thrown away exactly at the two places (`GET /profile/me`'s serialization, and the upload response) that would otherwise expose it to the caller.

## 2. Smallest correct contract change

Two independent, additive changes — either alone is sufficient for the frontend to function; making both is the cleanest and matches the existing `PhotoResponse` type that already exists and is already correctly shaped for this purpose:

1. **`profile.controller.ts::uploadPhoto`** — return the full object the service already computes, instead of a subset:
   ```ts
   sendSuccess(res, 'Photo uploaded', photo, 201); // photo: PhotoResponse { id, url, thumbnailUrl, isPrimary }
   ```
2. **`profile.mapper.ts::toProfileResponse` + `profile.service.ts::getMyProfile`/`getPublicProfile`** — change `ProfileResponse.photos` from `string[]` to `PhotoResponse[]`, and have the `photoRows.map(...)` step build `{id, url, thumbnailUrl, isPrimary}` per row instead of a bare url string (`p.id`/`p.is_primary` are already selected via `listPhotos()`'s `select('*')`, no new query needed).

Both changes are additive to the response shape (no field removed, no request shape changed, no migration needed) and use the `PhotoResponse` type/convention that already exists in `profile.types.ts` — this is a contract *widening*, not a redesign. Not implemented, per your instruction — backend remains frozen until you approve this specific change.

## 3. `is_profile_approved` — ownership

Traced every reference across the entire backend (`grep -rn "is_profile_approved"` — 2 source files, both read-only):

| File | Usage |
|---|---|
| `backend/src/repositories/matching.repository.ts:85` | `.eq('is_profile_approved', true)` — Matching feed filters candidates to approved profiles only |
| `backend/src/repositories/profile.repository.ts:45` | Present in the `UserProfileRow` TypeScript type (a read-only column mirror) |
| `supabase/migrations/20260812000200_...sql` | Column definition: `is_profile_approved BOOLEAN DEFAULT FALSE` |
| `supabase/migrations/20260812001800_profile_visibility_semantics.sql` | `is_profile_visible_to()` — requires `is_profile_approved = TRUE` in its one `EXISTS` clause, covering **both** the members/public path and the matches_only path (no visibility path bypasses it) |

**No code anywhere sets this column to `TRUE`.** Specifically checked and confirmed absent:
- `profile.repository.ts::insertProfile()` — inserts only the `basic`-section fields; `is_profile_approved` is not in `SECTION_FIELDS`/`FIELD_MAP` for any of the 8 profile sections (correctly so — it's a moderation flag, not meant to be user-editable), so it's never included in any Profile-domain write.
- Every documented Admin endpoint (`GET/PATCH /admin/members*`, `/admin/verification/*`, `/admin/payments/*`, `/admin/audit-logs`) — `PATCH /admin/members/:id/status` only writes `users.account_status` (service-role, per `docs/BACKEND-CONTRACT-FREEZE.md:163`); verification review only writes `verification_documents.status`. Neither touches `user_profiles` at all.
- No `super-admin` endpoint touches it either.

**Answers to your 6 questions:**
1. Nowhere — there is no code path in the entire frozen backend that sets it.
2. No endpoint owns this responsibility today.
3. No — there is no existing admin approval workflow for profile content; `PATCH /admin/members/:id/status` is an account-lifecycle action (ACTIVE/SUSPENDED/DELETED/BANNED), not a profile-content moderation action, and is a completely different column.
4. No — the frontend has no profile-approval UI anywhere (confirmed in the Stage 4 mock-data audit; nothing resembling "approve profile" exists in any admin page).
5. Yes — Matching's own frozen contract (`matching.repository.ts:85`) filters on this exact column, so Matching genuinely, structurally depends on it.
6. **This is a real backend contract gap, not simply an unbuilt business workflow that happens to belong to a later phase.** The distinction matters: since the column defaults to `FALSE` and nothing ever flips it, **the Matching feed as currently implemented would return zero candidates for every user, permanently** — not "until Admin integration adds an approval screen," but structurally, forever, under the contract exactly as frozen. This is not "Admin hasn't built the moderation UI yet" (which would be a normal, expected sequencing gap) — it's that no endpoint, admin or otherwise, is documented to ever produce a `TRUE` value at all. Recommend treating this as a genuine contract gap requiring a decision (e.g., an Admin-domain approval action, or an auto-approve-on-completion rule, or removing the requirement) before Matching integration, not something to discover mid-Matching-integration.

## 4. Recommended dependency/order for Matching integration

Do **not** begin Matching integration until one of the following is decided (your call, not mine to invent):
- (a) A real Admin-domain "approve profile" action is added to the backend contract, or
- (b) The requirement is changed to auto-approve (e.g., on reaching a completion threshold or on identity verification approval), or
- (c) `is_profile_approved` is removed from the visibility check entirely.

Whichever is chosen, it is a **backend contract change** (new/changed endpoint or changed RLS/visibility function), not something the frontend can compensate for — no frontend workaround exists that wouldn't mean re-implementing authorization client-side, which is explicitly against this project's rules.

The Photo ID gap (§1–2) is independent and narrower — it blocks only 2 of 6 Profile-domain photo flows and does not block Matching.

---

**STOP — investigation only, no code changed. Awaiting your decision on both gaps before any further integration.**
