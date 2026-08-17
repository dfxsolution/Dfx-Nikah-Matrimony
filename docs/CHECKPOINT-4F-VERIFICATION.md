# CHECKPOINT 4F — Identity Verification

## Item 0 — Security review (required before coding)
Reviewed the Checkpoint 4E finding: admins had blanket SELECT on `notifications`, granted without a documented requirement. Re-checked `docs/API-REQUIREMENTS.md` for this checkpoint — no admin notification-review endpoint or UI reference exists anywhere. Applied the same standard 4D already used for conversations/messages: **removed** (migration `20260812002100`). Notification rows reveal who sent whom an interest, who matched, who is messaging whom — undocumented blanket staff access to that is exactly what 4D already decided against for the equivalent messaging data.

## Pre-coding audit — critical discrepancy found
The frontend's `IVerificationAdapter` interface implies a 3-level progressive flow (Level 1 phone/email → Level 2 photo/selfie → Level 3 government ID), and `verification.store.ts`'s mock **auto-sets `livenessVerified: true` on every submission** — exactly the fake-liveness claim this checkpoint prohibits. Neither matches `VERIF.001`/`VERIF.002` (one combined submission: front+back+selfie together, one status) nor the already-validated DB schema (`UNIQUE(user_id)`, one status column). **Decision**: implemented the single combined-submission model matching the documented API and DB exactly. The frontend's 3-level interface and faked liveness are flagged as frontend/backend mismatches for the integration checkpoint — not built now.

## 1. Exact Verification APIs
| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/verification/submit` | Bearer | VERIF.001 |
| GET | `/verification/status` | Bearer | VERIF.002 |
| GET | `/admin/verification/pending` | Bearer, ADMIN/SUPER_ADMIN | ADM.004 — minimum admin-review endpoint your instructions explicitly permit |
| POST | `/admin/verification/{id}/review` | Bearer, ADMIN/SUPER_ADMIN | ADM.005 |

No endpoint invented beyond the documented four.

## 2. Verification State Machine
Single state machine (not separate selfie/ID machines) — deliberate, because VERIF.001 is one combined submission and the DB has one status column per user:
```
(no row) → PENDING → APPROVED
                   → REJECTED ──┐
                   → RESUBMIT ──┼→ PENDING (resubmission, same row)
```
- Submission while `PENDING` → 409 (already awaiting review).
- Submission while `APPROVED` → 409 (already verified).
- Resubmission allowed only from `REJECTED`/`RESUBMIT`.
- `UNIQUE(user_id)` means resubmission **updates** the same row — history is preserved via `audit_logs`, not via keeping old rows.

## 3. Government ID Workflow
`documentTypeCode` restricted to the DB's existing CHECK constraint (`PASSPORT`/`NATIONAL_ID`/`DRIVING_LICENSE`) — no country-specific types hardcoded beyond what's already approved. Files validated for MIME type (JPEG/PNG/PDF) and size (≤10MB, matching the bucket limit) server-side. No fake "government ID authenticity" check is performed — that remains a real backend/provider responsibility, not simulated.

## 4. Selfie/Liveness Workflow
A clean `LivenessProvider` interface (`verification.provider.ts`) with a single `NotConfiguredLivenessProvider` implementation that honestly reports `{available: false}`. `liveness_verified` is **never** set `true` by submission — verified by a direct DB assertion in the test suite. `SELFIE_SUBMITTED` and `LIVENESS_VERIFIED` are never conflated.

## 5. Admin Review Workflow
`APPROVE`/`REJECT`/`REQUEST_RESUBMIT`, gated by `requireScope('ADMIN','SUPER_ADMIN')` — role comes from the JWT-derived scope, never the request body. Every review write uses **optimistic concurrency** (`UPDATE ... WHERE status = <status just read>`): if a second admin already reviewed the case, zero rows match and the caller gets a clean 409 instead of silently overwriting the other admin's decision.

## 6. Storage/Security Results
`verification-documents` bucket confirmed private (`public=false`, unchanged from 3B). Live-tested: ANON denied; a non-owner/non-admin member cannot produce a usable signed URL for another member's document (RLS denies the underlying object read); admin gets short-lived (5-minute) signed URLs for review only. No storage credentials or service-role keys appear in any API response.

## 7. Audit Trail
Every admin decision is written to `audit_logs` (admin_id, action, entity_type/id, old_value/new_value) via the service-role client — the **only** service-role usage in this module, and narrowly scoped: the actual review write already happened through the admin's own RLS-scoped client; this insert only records that it happened (`audit_logs` has no INSERT policy for `authenticated` at all, by design since Checkpoint 3B). Found and fixed a real gap: the `audit_logs.action` CHECK constraint had `APPROVE_VERIFICATION`/`REJECT_VERIFICATION` but nothing for a resubmission request — widened additively (migration `20260812002400`) rather than misrecording a resubmission as a rejection.

## 8. Notification Integration
Three notification types added (`VERIFICATION_APPROVED`/`REJECTED`/`RESUBMISSION_REQUIRED`) — not in the frontend's original `EventType` enum, added because this checkpoint's own instructions explicitly list these as event sources to wire, and the DB's type column has no CHECK constraint (safe, additive). All copy comes from `verification.mapper.ts`'s safe-reason-message mapping — the raw `reasonCode` is never sent to the member, only a mapped, generic sentence (test asserts the raw code string never appears in a rejection response).

## 9. Database Changes (5 migrations, all additive)
`20260812002100` (removed admin notification access — item 0), `20260812002200` (verification-status cross-user visibility, reusing the `is_profile_visible_to()` helper from 4C, status-column-only projection), `20260812002300` (owner resubmit UPDATE policy — real gap found: no policy let a member update their own row at all), `20260812002400` (audit action widening). All reset → linted → regression-tested.

## 10. RLS/Security Test Results
Member cannot approve/reject/change status (blocked at `requireScope`, 403); cannot access another member's document/case (404/empty, no existence leak); cannot forge an admin identity (scope is JWT-derived); an admin cannot review a case twice or race another admin into a double-decision (409, optimistic concurrency); anon denied entirely; no service-role credentials ever appear in a response.

## 11. Concurrency Results
5 simultaneous first-time submissions → exactly 1 row (fixed a real gap along the way: the DB's `UNIQUE(user_id)` race wasn't caught defensively, mirroring the exact issue already fixed for Interests in 4C — now caught the same way, translating Postgres `23505` into a clean 409). Two admins reviewing the same case simultaneously → exactly one 200 and one 409, final DB state is `APPROVED` **or** `REJECTED`, never both.

## 12. Automated Test Results
**116/116 pass** (97 existing + 19 new verification tests), all against real local Supabase. Cross-domain assertions confirm: approval flips Profile's `isVerified` to `true` (no longer the email-confirmation proxy), a real `VERIFICATION_APPROVED`/`REJECTED`/`RESUBMISSION_REQUIRED` notification is emitted through the actual shared service, and the audit log is genuinely written — nothing asserted via manual row inserts.

## 13. Swagger Results
41 total documented paths; all 4 verification paths present, `Verification` tag added, UI serves 200.

## 14. Frontend Compatibility Findings
1. Frontend implies a 3-level progressive flow; backend implements one combined submission (matches VERIF.001/DB exactly) — integration will need to collapse the frontend's level-based UI onto this single state machine.
2. Frontend fakes `livenessVerified: true` on every submission — must be removed at integration; the real field will almost always read `false` until a provider exists.
3. Frontend `VerificationStatus` has extra values (`UNVERIFIED`, `VERIFIED`, `EXPIRED`) not in the DB CHECK constraint (`PENDING`/`UNDER_REVIEW`/`APPROVED`/`REJECTED`/`RESUBMIT`) — needs reconciling.
4. Frontend `RejectionReasonCode` has `SUSPICIOUS_SUBMISSION`, not implemented here (no clear safe-message equivalent, and no requirement referenced it) — flagged, not added speculatively.
5. **`isVerified` across Profile and Matching now means IDENTITY_VERIFIED**, not email-confirmed — this is a behavior change from 4B/4C's documented approximation, done deliberately per instruction 15. Any frontend code currently treating `isVerified` as "signed up successfully" will need to account for this at integration.
6. `VERIF.002`'s documented response includes `adminNote` verbatim — in tension with instruction 10's "don't expose internal notes." Returned as-is (there's no internal/external note schema split); flagged as a real tension for a future decision, not silently resolved either way.

## 15. Third-Party Provider Gaps
No KYC/document-authenticity provider. No liveness/biometric provider. No OCR. The `LivenessProvider` interface exists specifically so one can be wired in later without touching the submission flow's shape — only `verification.provider.ts`'s single implementation class would need to change.

## 16. Remaining Risks
- `adminNote` tension (above) unresolved by design — needs a product decision.
- No provider integration — all review is manual today, by design for this phase.
- `verification_level` column exists (0–4) but nothing currently uses levels beyond 0 — consistent with implementing the single documented flow, not the frontend's speculative leveled one.
- Document image files uploaded via this checkpoint's tests remain in the local Storage bucket after test cleanup (test users are deleted, cascading their DB rows, but the underlying storage objects are not explicitly removed) — low priority for local dev, worth a cleanup pass before any shared/staging environment.

## 17. Recommendation for Checkpoint 4G
**Subscriptions** — it's the next unbuilt domain referenced by placeholders already in Profile/Matching (`isPremium: false`), has a fully validated schema (`subscription_plans`/`subscriptions`) since Checkpoint 3B, and is a cleaner, lower-sensitivity domain than Payments to build the read/write model against before wiring an actual payment gateway.
