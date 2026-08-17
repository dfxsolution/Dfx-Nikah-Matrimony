# Stage 5 — Profile API Integration

Scope: PROFILE domain only (PROFILE.001–006). No other domain integrated. Backend untouched (`backend/`, `supabase/` remain fully untracked/unmodified — confirmed via `git status`). No UI redesign — every change is a data-source replacement or a direct, small correctness fix tied to a Profile field now being real.

## 1. Files modified

New:
- `src/lib/api/httpClient.ts` — shared authenticated fetch + envelope-unwrap (used by both Auth and Profile now; `authApi.ts` refactored onto it, no behavior change)
- `src/lib/api/getAuthToken.ts` — single accessor for the session token for non-component API modules
- `src/features/profile/api/profileApi.ts` — real `/profile/*` client (types mirror backend exactly)
- `src/features/onboarding/utils/profileToDraft.ts` — `extractDraftFromProfile()`, `hasCompletedOnboardingBackend()`

Modified:
- `src/lib/api/authApi.ts` — refactored onto `httpClient.ts` (no behavior change, removes duplicated envelope-unwrap code)
- `src/features/profile/api/profileService.ts` — `getMyProfile`/`updateSection`/`uploadPhoto`/`deletePhoto`/`setPrimaryPhoto` now call the real backend; `getPublicProfile` intentionally left mocked (see §13)
- `src/features/profile/hooks/useProfileQueries.ts` — `useMyProfile` gated on `isAuthenticated`; `useUpdateProfileSection` now merges the real `completionScore` into cache; added `useUploadProfilePhoto`
- `src/features/onboarding/components/OnboardingWizard.tsx` — real per-step backend saves, backend-driven resume/skip, real photo upload, removed the fake `setTimeout` "submission"
- `src/app/(app)/profile/page.tsx` — real `completionScore`/`isVerified` replace hardcoded 75%/"Verified"; delete/set-primary-photo actions disabled with an honest message (contract gap, see §13)
- `src/features/dashboard/components/HomePage.tsx` — profile-completion widget now uses real `completionScore` instead of being (incorrectly) derived from verification status; `usr-current` fallback removed
- `.gitignore` — untouched by me this stage (already modified prior to Stage 5)

## 2. APIs integrated

| API | Used by |
|---|---|
| `GET /profile/me` | `useMyProfile()` → profile page, onboarding wizard (resume/skip), dashboard completion widget |
| `PATCH /profile/:section` (all 8 sections) | `useUpdateProfileSection()` → onboarding wizard steps, `EditProfileController` (existing edit-profile drawer) |
| `POST /profile/photos/upload` | `useUploadProfilePhoto()` → onboarding photo step, profile page gallery |
| `GET /profile/:id` | **Not integrated this stage** — see §13 |
| `DELETE /profile/photos/:photoId`, `POST /profile/photos/:photoId/primary` | Implemented in `profileApi`/`profileService` but **not reachable from any UI** — see §13 (contract gap) |

## 3. Mock sources replaced

- `MOCK_MY_PROFILE` singleton in `profileService.ts` — removed; `getMyProfile()` now always calls the backend.
- `profileService.updateSection()`'s `Object.assign(MOCK_MY_PROFILE, data)` — removed; real `PATCH`.
- `profileService.uploadPhoto()`'s `URL.createObjectURL` treated as persistence — removed; real multipart upload, backend-returned signed URL.
- `OnboardingWizard`'s `await new Promise(setTimeout(...1200))` fake final-step "submission" — removed; the last step's real `PATCH /profile/privacy` call is what actually happens.
- Hardcoded `75%`/`80%`/`100%` profile-completion literals (profile page, dashboard) — replaced with `profile.completionScore`.
- `user?.id || 'usr-current'` fallback — removed in `HomePage.tsx` and the onboarding `CompletionScreen` (both now use the real authenticated `user.id`; `IdentityVerificationStep.tsx` was left untouched since it's Verification domain, out of scope).

Not touched (correctly deferred, not silently left half-done): `profileService.getPublicProfile()`'s mock-match lookup (§13), all Matching/Interests/Messaging/Notifications/Verification/Subscription/Admin/Super-Admin mocks.

## 4. Profile completion implementation

`completionScore` is computed **only** by the backend (`calculateCompletionScore()` in `profile.mapper.ts`) and returned by both `GET /profile/me` and every `PATCH /profile/:section` call. The frontend never recalculates it — `useUpdateProfileSection`'s `onSuccess` merges the returned score directly into the React Query cache. The pre-existing (unused, dead) `calculateProfileCompletion()` util in `features/profile-forms/utils/profileCompletion.ts` was left alone — it has zero callers, so it isn't a competing/duplicated live calculation, just untouched dead code.

**Onboarding completion signal**: the backend has no dedicated "onboarding complete" flag, so `hasCompletedOnboardingBackend()` checks whether `profileVisibility` (the privacy section — the wizard's last required step) has ever been saved. This is a direct one-field check against real backend data, not a re-implementation of the scoring algorithm. On `OnboardingWizard` mount, if this is already true (e.g., a returning user on a fresh browser with no local onboarding state), the wizard is skipped entirely and the user is sent to `/home` — the backend, not local `useOnboardingStore` state, is authoritative. The local `onboardingStatus` flag is retained only as in-session wizard-navigation UX state; it never overrides what the backend says.

## 5. Photo/storage implementation

Upload is fully real: `MediaUploader`'s existing compression/preview UI is unchanged; its `onUpload` callback now calls `POST /profile/photos/upload` (multipart), and the resulting photo is only ever displayed once the backend confirms it and it comes back through `GET /profile/me`. No blob URL is treated as permanent.

**Delete and set-primary-photo are implemented at the API layer but not wired to any button** — see the contract gap in §13. The two buttons in the profile page's gallery modal are still visible (no UI redesign) but now show an honest "Not available yet" message instead of pretending to succeed.

## 6. Request/response mappings

- Envelope unwrap (`{success,data}` → bare value) is centralized once in `httpClient.ts`, used by every Profile (and Auth) call — not duplicated per call site.
- `BackendProfileResponse` (in `profileApi.ts`) mirrors `backend/src/modules/profile/profile.types.ts::ProfileResponse` field-for-field; `profileService.ts`'s `toMyProfileData()` is a documented pass-through (no transformation needed — the shapes were already identical, confirmed by reading the backend source, not assumed).
- `extractDraftFromProfile()` is the one isolated mapper for backend→onboarding-draft (strips non-form fields, drops nulls) — not duplicated across components.

## 7. Loading/error/empty states

- **Loading**: `useMyProfile`'s `isLoading` already drove the profile page's skeleton (pre-existing); `OnboardingWizard` now also blocks render (`profileLoading`) until the real profile is fetched, so it never flashes step 1 for a user who should be skipped.
- **Error**: `EditProfileController` already showed a toast on `onError` (pre-existing, verified correct). `OnboardingWizard` now shows an inline error banner and **does not advance the step** if a section PATCH fails (previously there was no real network call to fail). Photo upload errors are shown inline in the upload step.
- **Success ordering**: verified no "success" message/state is shown before the backend responds — `EditProfileController`'s toast and the wizard's step-advance both happen strictly in `onSuccess`/after `await`, never before the call.
- **Empty**: a brand-new user's `GET /profile/me` returns 200 with mostly-null fields and `completionScore: 0` (confirmed live, not assumed) — the profile page and wizard already handle this via existing `||`-fallback display conventions.

## 8. Authentication behavior

No new auth mechanism. Every Profile call goes through `getAuthToken()` (reads the same `auth-token` `AuthProvider` already manages) or, in `useProfileQueries.ts`, `useAuth()`. The user id is **never** sent by the frontend on any Profile call — the backend derives it from the JWT (`req.authUser.id`) for every endpoint, so there is no code path where the frontend could choose another user's profile id for a write.

## 9. Multi-user security test (live, against the running backend)

Registered two real users (A, B) and confirmed:
- `PATCH /profile/basic` as B does not affect A's stored data (A stayed `gender: female`, B independently set `gender: male`).
- B's `GET /profile/me` `completionScore` reflected only B's own saved sections (36, vs A's 79) — no cross-contamination.
- `GET /profile/:A_id` as B returned 404 rather than leaking anything (see §13 for why — RLS also requires `is_profile_approved=TRUE`, a flag no Profile-domain endpoint sets; this is expected, not a bug I introduced).
- Unauthenticated `GET /profile/me` → 401.
- All ownership/ID-derivation enforcement is backend/RLS-side, exactly as required — the frontend does not implement or rely on its own access control for this.

## 10. Refresh persistence test (live)

Full section-by-section save → `GET /profile/me` after each, and again after all 8 sections, confirmed: `completionScore` climbed from 0 → 36 → 46 → 57 → 64 → 68 → 71 → 79 as each real section was saved, and `profileVisibility: 'members'` persisted after the privacy step. A photo uploaded via multipart appeared in a **subsequent, separate** `GET /profile/me` call — genuine server-side persistence, not a session-only blob URL.

## 11. TypeScript/ESLint/test results

- `tsc --noEmit`: **0 errors in `src/`** (backend/tests/* pre-existing Jest-typing errors unrelated, not introduced by this stage).
- `eslint` on every touched file: **0 errors**; fixed 2 real errors introduced mid-stage (`react-hooks/rules-of-hooks` on the photo-upload step — resolved by extracting a properly named `PhotoUploadStep` component) before finishing. Remaining 6 warnings are all pre-existing unused-import/variable warnings in files this stage touched for unrelated reasons, not introduced by these changes.
- Backend's 211-test suite was **not** re-run, per your instruction — no backend file was modified (confirmed via `git status`: `backend/` and `supabase/` remain entirely untracked).
- Live integration tests performed directly against the running local backend (register → save all 8 sections → verify completion score and privacy persistence → logout-independent multi-user isolation → photo upload → validation-error case → unauthenticated case). All passed as described above.

## 12. Remaining issues

- Photo delete and set-primary-photo are not reachable from the UI (§13).
- `getPublicProfile` remains mocked (§13) — deferred to Matching integration.
- The dashboard's completion-widget descriptive text ("Your profile is fully complete & verified!" etc.) still reads verification status for its message copy, only the numeric score/progress-bar was corrected — touching the message text further would mean editing Verification-domain wording, out of this stage's scope.
- No frontend page currently surfaces "why is my public profile not visible to other members" (the `is_profile_approved` requirement found in §13) — worth the Matching-integration stage knowing about.

## 13. Backend contract gaps

**Gap 1 — no photo id is ever returned to the frontend.**
- API: `POST /profile/photos/upload`, `GET /profile/me`
- EXPECTED: a way for the frontend to later call `DELETE /profile/photos/:photoId` or `POST /profile/photos/:photoId/primary`, both of which require a `photoId` path parameter.
- ACTUAL: `profile.controller.ts`'s `uploadPhoto` handler only returns `{url, thumbnailUrl}` (discarding the `id`/`isPrimary` fields the service layer's `PhotoResponse` already computes); `GET /profile/me`'s `photos` field is typed and returned as `string[]` (bare URLs), never `PhotoResponse[]`.
- IMPACT: photo delete and set-primary-photo cannot be implemented against the frozen contract as currently exposed — a real, hard blocker for 2 of the 6 documented Profile photo flows. Not worked around; both UI actions are visibly disabled with an honest message instead.
- RECOMMENDATION: expose `id` (and `isPrimary`) in the upload response, and change `ProfileResponse.photos` to an array of `{id,url,thumbnailUrl,isPrimary}` objects instead of bare strings. This looks like a small, contained backend change (the service layer already computes everything needed) — flagging for your decision, not made.

**Observation (not a gap, informational)**: cross-user `GET /profile/:id` requires `user_profiles.is_profile_approved = TRUE` (RLS, `is_profile_visible_to()`), a flag no Profile-domain endpoint ever sets. A newly onboarded member's profile is therefore invisible to other members by default regardless of their own `profileVisibility` setting, until some other (likely Admin-domain) process approves it. Confirmed live, not guessed. Relevant to whoever integrates Matching next, not something this stage needed to resolve.

---

**STOP — awaiting your explicit approval. Not proceeding to Matching, Interests, Messaging, Verification, Payments, Admin, or Super Admin.**
