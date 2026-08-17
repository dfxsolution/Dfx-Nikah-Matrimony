# Stage 5B — Approved Backend Contract Corrections

Implements the two corrections approved after the Stage 5A investigation. Backend was frozen; these are deliberate, documented, approved post-freeze changes — not a silent reopening of the freeze. No frontend code was touched in this stage.

## 1. Photo response correction

**Problem** (Stage 5A): the photo `id` was computed by the service layer but discarded before reaching the client, at two points:
- `POST /profile/photos/upload`'s controller returned only `{url, thumbnailUrl}`.
- `GET /profile/me`'s `photos` field was typed/returned as `string[]` (bare signed URLs).

**Fix** (additive response-shape only — no request shape, schema, storage, ownership, RLS, or signed-URL-behavior change):
- `profile.controller.ts::uploadPhoto` now returns the full `PhotoResponse` object the service already computed (`sendSuccess(res, 'Photo uploaded', photo, 201)`).
- `profile.types.ts::ProfileResponse.photos` changed from `string[]` to `PhotoResponse[]`.
- `profile.service.ts`: replaced `buildPhotoUrls()` (returned a bare string) with `buildPhotoResponse()` (returns `{id, url, thumbnailUrl, isPrimary}`), used by both `getMyProfile()` and `getPublicProfile()`.
- Swagger descriptions on both routes updated to document the new shape.

Files touched: `profile.types.ts`, `profile.mapper.ts`, `profile.service.ts`, `profile.controller.ts`, `profile.routes.ts` (Swagger only).

## 2. Profile approval implementation

### Approval state semantics (kept authoritative, per your explicit instruction)

`user_profiles.approval_status` (`PENDING|APPROVED|REJECTED`) + `is_profile_approved` (boolean, the actual column RLS/Matching filter on) is the **matrimonial-profile publication/discovery moderation state** — entirely separate from `verification_documents.status` (**identity verification**). Kept deliberately un-connected:
- Onboarding completion does **not** auto-approve a profile.
- Identity verification approval does **not** auto-approve a profile.
- A profile can be `APPROVED` with `NOT_STARTED` identity verification, or `PENDING` approval with `APPROVED` identity verification — these are independent axes, by design.

### Schema — reused, nothing added

Investigated first, per your instruction. Everything required already existed from migration `20260812000200_profiles_and_preferences.sql`, unused until now:
- Columns: `approval_status`, `approval_reason_code`, `approval_rejected_by`, `approval_rejected_at`, `approval_admin_notes` (plus the pre-existing `is_profile_approved` boolean).
- RLS: `"Admins approve profiles"` — an `UPDATE` policy on `user_profiles` for `ADMIN`/`SUPER_ADMIN` scope, already present, never previously used by any endpoint.
- Audit action values: `APPROVE_PROFILE`/`REJECT_PROFILE` — already present in `audit_logs.action`'s CHECK constraint (migration `20260814000100`).

**No migration was written.** The only schema-adjacent gap found was that `approval_status` has no DB default (new rows are `NULL`, not `'PENDING'`) — fixed at the application layer instead of a migration: `profile.service.ts::updateProfileSection` now explicitly sets `approval_status: 'PENDING'` when a profile is first created (the `basic`-section creation path). Additive, no destructive change, no migration needed.

### New Admin API (smallest appropriate — 2 endpoints, mirroring the existing Verification admin-review pattern exactly)

| Endpoint | Purpose |
|---|---|
| `GET /admin/profiles/pending` | List profiles with `approval_status='PENDING'` (paginated) |
| `POST /admin/profiles/:userId/review` | `{action: APPROVE\|REJECT, reasonCode?, adminNote?}` — reasonCode required for REJECT, one of a fixed enum (`INCOMPLETE_INFORMATION|INAPPROPRIATE_CONTENT|PHOTO_QUALITY_ISSUE|SUSPECTED_FAKE_PROFILE|POLICY_VIOLATION|OTHER`) |

Both added to the existing `admin` module (`admin.types.ts`/`admin.validation.ts`/`admin.mapper.ts`/`admin.service.ts`/`admin.controller.ts`/`admin.routes.ts`) — no new module created, mounted under the already-`requireScope('ADMIN','SUPER_ADMIN')`-gated `/admin` router.

### Security

- The review write uses the **admin's own client** (`getUserClient`), not service-role — the pre-existing `"Admins approve profiles"` RLS policy already grants exactly this. No RLS was weakened or changed.
- The acting admin id is always `authUser.id` from `requireAuth`'s JWT-verified lookup — never read from the request body. Verified live: a request body containing `adminId`/`userId`/`role` fields impersonating a different admin was ignored; the audit log recorded the real caller.
- Optimistic-concurrency guard identical to `verification.service.ts::adminReview` — the update's WHERE clause requires `approval_status` still equal `'PENDING'`; a second reviewer racing the first gets a clean 409, never a silent double-apply.
- Audit trail write uses service-role (the only client permitted to insert into `audit_logs` — same narrow, pre-existing exception used everywhere else in this codebase), recording the real admin id, action, old/new approval status.
- A `MEMBER` calling `POST /admin/profiles/:userId/review` gets 403 from the same `requireScope` middleware gating every other `/admin` route — no new authorization logic was written, none was needed.
- **A member cannot set `is_profile_approved`/`approval_status` through the real Profile API** — verified live by sending those fields inside a legitimate `PATCH /profile/basic` body; the application-layer field allowlist (`profile.mapper.ts`'s `SECTION_FIELDS`/`FIELD_MAP`, unchanged) silently drops them; a service-role read afterward confirmed the columns were untouched.
- **Residual item — investigated in a follow-up (see below), column-level DB protection found not cleanly achievable under the current architecture.**

### Follow-up investigation: is database-level column protection for approval fields feasible?

Investigated whether Postgres/Supabase can enforce, at the database layer, that a MEMBER cannot write `is_profile_approved`, `approval_status`, `approval_reason_code`, `approval_rejected_by`, `approval_rejected_at`, `approval_admin_notes`, or `profile_completion_score` — as genuine defense-in-depth beneath the application allowlist. **Conclusion: not cleanly achievable without a trigger or a Postgres-role redesign, both explicitly out of scope for this follow-up. No change was made.**

Findings:
- Postgres's only native, non-trigger, column-differentiating mechanism is column-level privileges (`GRANT/REVOKE UPDATE (col_list) ON table TO role`) — genuinely built-in, not a hack.
- But this schema (confirmed via `grep` across every migration) grants table access to exactly three standard Supabase roles: `anon`, `authenticated`, `service_role`. There is **no separate Postgres role for MEMBER vs ADMIN/SUPER_ADMIN** — both connect as `authenticated`; the application's scope distinction (`user_roles.scope`) is enforced dynamically inside RLS policy expressions (`user_has_scope()`), not via a static Postgres role.
- Column-level `REVOKE` is static per-role. Revoking `UPDATE` on the approval columns from `authenticated` would block a MEMBER's write — but it would **also block the admin's legitimate review write**, since the new `POST /admin/profiles/:userId/review` endpoint also connects via `getUserClient()` as `authenticated` (that's precisely what lets it use the pre-existing `"Admins approve profiles"` RLS policy without service-role). Static column privileges cannot distinguish the two calls — this would break the just-approved Stage 5B feature.
- The alternative that *could* distinguish them — a `WITH CHECK` expression comparing the row's OLD values to NEW values (to allow admins to change these columns but forbid members from changing them) — is not expressible as a plain declarative RLS check in Postgres; RLS `WITH CHECK` evaluates only the resulting NEW row, with no built-in OLD-row reference. The only way to get an OLD-vs-NEW comparison declaratively would be a self-referential subquery inside the policy (re-reading the row from within its own policy) or a trigger. The subquery approach introduces exactly the class of self-referential-policy-recursion risk this codebase has explicitly guarded against in prior checkpoints (Checkpoint 3B), for a benefit that a trigger would achieve far more simply — and triggers were explicitly excluded from this follow-up. A genuine per-scope Postgres role would work cleanly, but that is a real RLS/role-architecture redesign, also explicitly excluded.
- **No change was made** — forcing either excluded option would violate this follow-up's own constraints more than the residual risk justifies.

**Adopted model, now the documented, final position** (per your explicit instruction for this exact outcome):
- **Backend application-layer allowlist = primary enforcement.** `profile.mapper.ts`'s `SECTION_FIELDS`/`FIELD_MAP` is the actual mechanism preventing a MEMBER from ever writing an approval field through the real API — verified in Stage 5B's tests (a smuggled `approvalStatus`/`isProfileApproved` field in a legitimate section PATCH is silently dropped).
- **RLS = row-level defense.** `"Users update own profile"` still correctly confines a member to their own row; `"Admins approve profiles"` correctly requires ADMIN/SUPER_ADMIN scope for cross-row writes. Neither was changed or weakened.
- **Database column-level enforcement = deferred**, not silently dropped — this section is the record of that decision and why, so it isn't rediscovered as a surprise later. If a genuine need arises (e.g., a future untrusted direct-DB access path), the real fix would be a dedicated Postgres role per scope, decided and scoped deliberately, not retrofitted as a quick trigger.

### User experience (not built, per your explicit instruction)

No member-facing endpoint or frontend change was added to surface approval status or rejection reason to the member. The "future intended state" flow you described (submit → pending → admin reviews → approved/rejected → safe reason shown) is accurately reflected by the schema and the new Admin API, but the member-facing half (a read endpoint, a safe-reason-message mapper analogous to `verification.mapper.ts::safeReasonMessage`, and any frontend display) does not exist yet — flagging as the natural next increment when you approve it, not built now.

## 3. APIs changed/added

- Changed (response shape only): `GET /profile/me`, `POST /profile/photos/upload`.
- Added: `GET /admin/profiles/pending`, `POST /admin/profiles/:userId/review`.

## 4. Database/migrations changed

**None.** No new migration file. `approval_status='PENDING'` is now set explicitly by the application at profile-creation time (see above) — a code change, not a schema change.

## 5. RLS/security changes

**None.** The `"Admins approve profiles"` policy already existed and was simply used for the first time. No policy was added, modified, or weakened.

## 6. Tests

Added 17 new tests (5 photo-contract + 12 profile-approval), all against real local Supabase, no mocks:

**Photo contract** (`profile.test.ts`, new describe block): upload returns full PhotoResponse with real id; `GET /profile/me` exposes photo objects not bare strings; a second upload is not primary by default; set-primary by id persists across refetch; delete by id persists across refetch (count drops, deleted id absent).

**Profile approval** (`admin.test.ts`, new describe block): fresh profile starts `PENDING`/`is_profile_approved=false`; `GET /admin/profiles/pending` lists it; MEMBER blocked (403) from the review endpoint; MEMBER cannot set approval fields via the real Profile API (smuggled fields silently dropped); invalid profile id → 404; REJECT without `reasonCode` → 400; ADMIN can approve (`is_profile_approved` becomes true); ADMIN can reject with a structured reason (`is_profile_approved` stays false, reason code + rejecting admin id recorded); SUPER_ADMIN can approve; an already-reviewed profile cannot be reviewed again (409); a spoofed `adminId`/`userId`/`role` in the request body is ignored — the audit log shows the real caller; a genuine concurrent double-review race resolves to exactly one 200 and one 409.

## 7. Swagger

Both new endpoints documented via `@openapi` JSDoc on `admin.routes.ts`, generated from the real route implementation (not hand-written separately). Verified live against the running dev server: `/api/docs.json` includes both `/admin/profiles/pending` and `/admin/profiles/{userId}/review`; `/api/docs` (Swagger UI) responds. `profile.routes.ts`'s existing JSDoc for `/profile/me` and `/profile/photos/upload` updated to describe the corrected response shape.

## 8. Documentation

- This document.
- `docs/BACKEND-CONTRACT-FREEZE.md`: added a "POST-FREEZE CORRECTIONS" note at the top (does not silently edit the original frozen description), updated the Profile and Admin endpoint tables to reflect the new/changed contract.

## 9. Backend regression result

- **Previous baseline**: 211/211.
- **New total**: 228/228 (211 original + 17 new).
- **Pass/fail**: all passing, run twice consecutively clean (concurrency test included both times).
- **New tests added**: 17 (5 photo, 12 profile-approval).

## 10. Remaining issues

- Member-facing approval-status/rejection-reason visibility does not exist yet (deliberately, per your instruction — see §2 User Experience).
- Database column-level protection for approval fields was investigated (post-Stage-5B follow-up, see §2) and found not cleanly achievable without a trigger or a Postgres-role redesign, both explicitly out of scope. Adopted, final model: backend allowlist = primary enforcement, RLS = row-level defense, DB column-level enforcement = deliberately deferred. Not a gap needing further action unless a genuine untrusted direct-DB access path emerges later.
- A safe-reason-message mapper (mirroring `verification.mapper.ts::safeReasonMessage`) for profile rejection reasons was not built, since nothing consumes it yet (no member-facing endpoint exists to display it).
- Matching integration itself remains not started, per your instruction — approved profiles are now structurally capable of appearing in the Matching feed's `is_profile_approved=TRUE` filter, but Matching was not touched or tested end-to-end in this stage.

---

**STOP — awaiting your explicit approval. Not proceeding to Matching, Interests, Messaging, Verification, or Payments integration.**
