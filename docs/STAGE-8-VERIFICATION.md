# Stage 8 — Verification Frontend Integration

Checkpoint report. Backend Verification module was pre-existing and frozen;
no backend code or schema was touched this stage. No genuine contract gap
was found — all 4 named endpoints already covered every real frontend need.

## 1. Files changed/deleted

**New (real backend integration):**
- `src/features/verification/api/verificationApi.ts` — all 4 endpoints
- `src/features/verification/hooks/useVerificationQueries.ts` — `useVerificationStatus`, `useSubmitVerification`, `useAdminVerificationQueue`, `useAdminReviewVerification`

**Rewritten:**
- `src/features/onboarding/components/IdentityVerificationStep.tsx` — real submit/status; real `File` objects held in state (not discarded blob-URL-only strings) and sent via multipart `FormData`; document type options corrected to the real enum (`PASSPORT|NATIONAL_ID|DRIVING_LICENSE`, dropped the non-existent `OTHER`/misspelled `DRIVERS_LICENSE`); every liveness claim removed
- `src/features/onboarding/components/OnboardingWizard.tsx` (`CompletionScreen`) — reads `useVerificationStatus()` instead of the store
- `src/features/dashboard/components/HomePage.tsx` — verification status badge now reads the real hook; status comparisons corrected to the real enum (`PENDING|UNDER_REVIEW|APPROVED|REJECTED|RESUBMIT`, dropped non-existent `VERIFIED`/`RESUBMISSION_REQUIRED`)
- `src/app/admin/verification/page.tsx` — real queue (`GET /admin/verification/pending`) and real review action (`POST /admin/verification/:id/review`); reason-code dropdown corrected to the real 8-value enum (removed `SUSPICIOUS_SUBMISSION`, which never existed backend-side; added `DOCUMENT_NOT_SUPPORTED`/`LIVENESS_FAILED`)

**Deleted (confirmed zero remaining consumers before deletion, including a live one found and migrated first — see §4):**
- `src/stores/verification.store.ts`, `src/api/verification.api.ts`, `src/repositories/verification.repository.ts`
- `src/services/verification/mockVerificationAdapter.ts`, `src/services/verification/verificationAdapter.interface.ts`
- `src/domain/verification/types.ts`
- `src/app/(app)/account/verification/page.tsx` — a second, fully separate, unreachable verification page (zero navigation links found anywhere, confirmed by repo-wide search) that duplicated the real onboarding flow with even more mock behavior (hardcoded `'usr-current'`, local-only `useState` status, misspelled `DRIVING_LICENCE`); deleted rather than rewired since nothing links to it

## 2. APIs integrated
`POST /verification/submit`, `GET /verification/status`, `GET /admin/verification/pending`, `POST /admin/verification/:id/review` — all 4, each verified live against real local Supabase (§5).

## 3. Mock sources removed
Fake liveness (`livenessVerified: true` on every submission) — removed entirely. Fake government-ID/document state (Zustand-persisted, `localStorage`-backed) — removed; the backend's private `verification-documents` Storage bucket is now the only place documents live. Hardcoded `userId: 'usr-current'` / hardcoded reviewer `'Admin Operator'` — removed; both member and admin identity now come from the real JWT-derived session on both ends.

## 4. Important security/data-storage findings
- **Real active consumer found mid-migration**: `HomePage.tsx` was still reading `useVerificationStore` directly (missed by a first-pass grep because the store had *two* consumers, not one) — found and migrated to the real hook before deleting the store, avoiding a build break.
- **No liveness capability claimed anywhere.** Backend has no configured liveness provider (`verification.provider.ts`'s `NotConfiguredLivenessProvider`) and never sets `liveness_verified=true`. Every frontend "Liveness Passed"/biometric-match claim was removed; the selfie step is now labeled "Selfie Photo (For Manual Comparison)" and the pending-review banner says "Submitted," not "Liveness Passed."
- **Documents never touch localStorage.** Real `File` objects are held in component state only until the multipart `POST /verification/submit` call; nothing is persisted client-side. Preview `URL.createObjectURL` blobs are display-only and revoked/discarded on unmount, same pattern already used elsewhere in the app (Profile photos).
- **Rejection reasons**: verified live that `GET /verification/status`'s `rejectionReason` is always the backend's safe, mapped message (e.g. "The document image was unclear...") — never the raw `reasonCode` — and the frontend renders exactly that string, never the code itself (instruction 13).
- **Admin authorization**: verified live that a non-admin caller gets 403 on the queue endpoint, and that the acting admin is never sent in the request body — the backend derives it from the JWT (confirmed by reading `verification.service.ts::adminReview`, `adminId` parameter comes only from `req.authUser`).
- **No "reviewed history" endpoint exists** in the frozen contract (only the pending queue + the review action) — the admin page's "Reviewed History" tab was changed from a fake local table to an honest pointer at the real platform audit log (`APPROVE_VERIFICATION`/`REJECT_VERIFICATION`/`REQUEST_VERIFICATION_RESUBMIT` actions), rather than inventing a duplicate data source.

## 5. Test/type-check/lint results
Manual integration testing against the running local backend + local Supabase (real, not mocked), with disposable users cleaned up afterward:
NOT_STARTED before submit; real multipart submit (real image bytes) → PENDING; duplicate submit → 409; non-admin blocked from admin queue → 403; admin queue returns real signed image URLs matching the exact response shape; reject with reasonCode → status REJECTED, `rejectionReason` is the safe mapped message, raw code never exposed; double-review on an already-decided case → 409 (optimistic concurrency preserved); resubmission after rejection accepted (same verification row, new document type); reject without a reasonCode → 400 (validation); approve → APPROVED; unauthenticated → 401.

Backend regression suite re-run unmodified: **228/228 passing** (same baseline as Stage 7 — no backend code changed).

`npx tsc --noEmit`: **0 errors**. `npx eslint` on every touched file: **0 errors** (exit code 0), only pre-existing `<img>`/unused-import warnings unrelated to this stage's changes.

## 6. Remaining gaps
- Admin's "Email/Phone/Selfie Liveness/Photo Approval/Manual Review" subtabs remain decorative placeholders — no backend endpoint exists for any of them in the frozen contract; unchanged from before this stage, not fixed (would require inventing capability).
- "Reviewed History" tab now points at the real Admin Audit Log rather than showing fabricated data — a full inline history view would need either a new backend list endpoint or joining `audit_logs` with user names client-side, both out of scope for this checkpoint's 4-endpoint contract.
- No liveness/biometric capability exists in the platform at all (by design, documented) — the UI is now honest about this rather than papering over it.

## 7. Recommended next checkpoint
Not proceeding to Payments, Subscriptions, Admin, or Super Admin per your instruction. Awaiting your approval to continue.
