# Phase 4 — Frontend API Integration Preparation & Final Mapping

Audit only. No API integration was started, no mock data was deleted, no UI was redesigned, no backend file was touched. Builds on `docs/BACKEND-CONTRACT-FREEZE.md`, `docs/FRONTEND-MOCK-DATA-INVENTORY.md`, `docs/FRONTEND-API-INTEGRATION-MAP.md`, and the Phase 5A auth work (Stages 1–3A, already implemented and tested).

## 1. Current architecture

- **Backend**: frozen, 211/211 tests, 63 method+path combinations across 11 domains (`docs/BACKEND-CONTRACT-FREEZE.md`).
- **Auth**: real, single-mechanism, working (see §8). `AuthProvider` verifies every session against `GET /auth/session`; `AdminAuthGuard`/`SuperAdminAuthGuard` gate on that backend-confirmed role only. No mock/fabricated session path exists anywhere.
- **Every non-auth domain** (Profile, Matching, Interests, Messaging, Notifications, Verification, Subscriptions, Payments, Admin, Super Admin) is still 100% frontend mock/local-state — **zero live calls to the backend outside `/auth/*`**.
- **API client**: `src/lib/api/authApi.ts` (new, Phase 5A) is the only real fetch-based client that exists today, calling `NEXT_PUBLIC_API_BASE_URL` (now defined, `http://localhost:4000/api/v1` in dev). No equivalent client exists yet for any other domain.

## 2. API integration matrix

Status legend: **MOCK** (fake data, no backend awareness) · **PARTIAL** (some real wiring, some mock) · **DEAD SERVICE** (a real-shaped `*.api.ts` file exists but nothing imports it) · **ALREADY INTEGRATED** · **NOT REQUIRED** (no product requirement / explicitly deferred).

| # | Domain | Backend | Frontend page/component/hook/service | State | Required work (short) | Auth req. |
|---|---|---|---|---|---|---|
| 1 | Auth | `POST /auth/{register,login,logout,refresh}`, `GET /auth/session` | `AuthProvider`, `authService.ts`, `authApi.ts`, `useAuthMutations.ts` | **ALREADY INTEGRATED** | None — done in Phase 5A | — |
| 2 | Auth (password reset) | `POST /auth/password-reset/{request,confirm}` | No page exists (`/auth/forgot-password`, `/auth/reset-password` are dangling links) | MOCK (absent) | Build 2 new pages + wire to existing endpoints | None |
| 3 | Admin/Super Admin login | `POST /admin/auth/login`, `/super-admin/auth/login` | Same `LoginForm`/`useLoginMutation` path as member login (Phase 5A) | **ALREADY INTEGRATED** | None | — |
| 4 | Profile (own) | `GET/PATCH /profile/*` | `profileService.ts` (`MOCK_MY_PROFILE`) | MOCK | Replace singleton with real fetch + section PATCH | Bearer |
| 5 | Profile photos | `POST /profile/photos/upload` (multipart) | None — `URL.createObjectURL` only | MOCK | Build real multipart upload from scratch | Bearer |
| 6 | Matches feed | `GET /matches/feed` | `matchesService.ts` (`MOCK_MATCHES`) | MOCK | Replace with real fetch; shape already closely aligned | Bearer |
| 7 | Recommendations | `GET /matches/recommendations` | `matchesService.getRecommendations()` | MOCK | Replace with real fetch; unwrap envelope | Bearer |
| 8 | Interests (send/accept/reject/withdraw/shortlist) | `POST /interests/*`, `DELETE /interests/:id` | 3 parallel stores (`interaction.store`, `interest.store`, `matchesService.sendInterest`) | MOCK, **duplicated** | Pick ONE canonical store first, then wire | Bearer |
| 9 | Conversations/messages | `GET /messages/conversations`, `/:conversationId` | `chatService.ts` | MOCK | Replace with real fetch; add cursor pagination (missing today) | Bearer |
| 10 | Voice messages | `POST /:conversationId/voice-upload-url`, `GET /:id/voice-url` | Not implemented | MOCK (absent) | Net-new feature build | Bearer |
| 11 | Notifications | `GET /notifications`, `/unread-count`, `POST /mark-all-read`, `PATCH /:id/read` | `notificationService.ts` | MOCK | Replace with real fetch; add pagination params | Bearer |
| 12 | Verification submit | `POST /verification/submit` | `verification.store.ts` + `mockVerificationAdapter.ts` | MOCK, **critical rework needed** | Collapse 3-level UI model onto backend's single submission; remove faked liveness/hardcoded id | Bearer |
| 13 | Admin verification review | `GET /admin/verification/pending`, `POST /admin/verification/:id/review` | `useVerificationStore` (live) vs `verification.api.ts` (**DEAD SERVICE**) | MOCK/DEAD | Use the live store as the base; discard the dead service file | Bearer, ADMIN/SUPER_ADMIN |
| 14 | Subscriptions (plans/me) | `GET /subscriptions/plans`, `/me` | `useSubscriptionStore` | MOCK | Replace with real fetch | Bearer |
| 15 | Checkout/Payments | `POST /payments/intent`, `/confirm`, webhook | `/premium` page — **zero wiring today, blank slate** | MOCK (absent) | Net-new build against PAY.001, not SUB.003 (see §12) | Bearer |
| 16 | Admin members | `GET /admin/members`, `/:id`, `PATCH /:id/status` | `member.api.ts` (**DEAD SERVICE**) + local `useState` | MOCK/DEAD | Wire page to real fetch; reconcile status enum (see §5) | Bearer, ADMIN/SUPER_ADMIN |
| 17 | Admin payments (read-only) | `GET /admin/payments/transactions` | `payment.api.ts` (**DEAD SERVICE**) + local `useState` | MOCK/DEAD | Wire page to real fetch; fix hardcoded `₹` prefix bug independent of integration | Bearer, ADMIN/SUPER_ADMIN |
| 18 | Admin audit logs | `GET /admin/audit-logs` | `useAdminStore.auditLogs` (non-persisted) | MOCK | Wire page to real fetch; implement the currently-decorative filter | Bearer, ADMIN/SUPER_ADMIN |
| 19 | Admin refund | **No endpoint** (ADM.007 deferred) | "Issue Refund" button, decorative | MOCK | **NOT REQUIRED** this phase | — |
| 20 | Admin subscription-plan mgmt | **No endpoint** (not in SUP.001–005) | Hardcoded array, decorative buttons | MOCK | **NOT REQUIRED** this phase | — |
| 21 | Super Admin stats | `GET /super-admin/stats` | No page exists | MOCK (absent) | Net-new page | Bearer, SUPER_ADMIN |
| 22 | Super Admin feature flags | `GET/PATCH /super-admin/feature-flags` | Local `useState`, closest-aligned shape | MOCK | Replace with real fetch — best first Super-Admin candidate | Bearer, SUPER_ADMIN |
| 23 | Super Admin settings | `GET/PATCH /super-admin/settings/business` | 100% static JSX; `settings.api.ts` exists but **DEAD SERVICE** | MOCK/DEAD | Wire page to real fetch, using existing DTO shape as a start | Bearer, SUPER_ADMIN |
| 24 | Super Admin admin-account mgmt | `GET/POST/PATCH/DELETE /super-admin/admins*` | No page exists | MOCK (absent) | Net-new page (backend fully ready) | Bearer, SUPER_ADMIN |
| 25 | Super Admin permissions | `GET /super-admin/permissions` | No page exists | MOCK (absent) | Net-new page | Bearer, SUPER_ADMIN |

Every row above needs, in addition to its specific work: unwrap the `{success,data}` envelope (universal, mechanical), add loading/error/empty states (see §9), and route through `Authorization: Bearer <token>` for all but the two public auth endpoints.

## 3. Mock-data inventory summary

Full detail in `docs/FRONTEND-MOCK-DATA-INVENTORY.md` (unchanged since Phase 5, still accurate). Categories A (must-replace, ~15 flows, table above), B (marketing copy — leave alone), C (masterData/tenant config — `tenant.store`'s multi-currency concept has no backend equivalent), D (placeholder seed data, low priority), E (decorative/dead code).

## 4. Duplicate stores/services — one canonical source recommended per group

| Duplicate group | Files | Recommendation |
|---|---|---|
| Interest/like actions | `interaction.store.ts`, `interest.store.ts`, `matchesService.sendInterest` (no-op) | Pick **one** (recommend `interest.store.ts` — most complete lifecycle modeling) as canonical; the other two should not be wired to any API |
| Premium/subscription tier state | `useSubscriptionStore`, `usePremiumStore` (orphaned duplicate, confirm zero consumers before touching) | Canonical: `useSubscriptionStore` |
| Verification DTOs | `verification.store.ts`'s live model vs `src/domain/verification/types.ts`'s `VerificationDocumentDTO` variant | Canonical: the live store's shape, reconciled against backend's `VerificationStatusResponse` |
| Admin verification review | `useVerificationStore` (live) vs `verification.api.ts` (dead) | Canonical: `useVerificationStore`; delete `verification.api.ts` once superseded |
| Admin members/payments/settings services | `member.api.ts`, `payment.api.ts`, `settings.api.ts` (all dead, never imported) | Their shapes are a reasonable starting point for real request/response types, but the live pages' own local state is what actually needs replacing — not "finishing" these files |
| Mock ID schemes | 7+ incompatible id formats (`usr_1001`, `m_001`, `"1".."6"`, `conv-N`, `n1..n3`, `vdoc-...`, `"#1001"`/`tx-101`/`tx-901`) plus substring-matching bridges (`id.includes('accepted')`) | None of this aliasing glue should be preserved — once real UUIDs flow, delete outright, don't adapt |
| Hardcoded mock user id | `user?.id \|\| 'usr-current'` in `OnboardingWizard.tsx`, `IdentityVerificationStep.tsx`, `HomePage.tsx`'s verification lookup | Replace with the real `AuthProvider`-verified `user.id` — trivial once each screen is wired, called out because it's the same fallback repeated in 3 places |
| `URL.createObjectURL` as fake persistence | `profileService.ts` photo upload | Must become a real multipart upload; a blob URL is not persistence and will not survive a refresh |

No deletions performed — this is identification only, per your instruction.

## 5. Response-shape mismatches

- **Universal**: bare array/object (frontend) vs `{success,message,data}` (backend) — the single most common mismatch, present at every integration point. Mechanical fix: unwrap `.data` in each new service call, not a backend change.
- **Field-name/enum differences** (not fixed, documented per Phase 5): admin member status (`PENDING_APPROVAL/BLOCKED/REPORTED/ARCHIVED` (frontend) vs `ACTIVE/SUSPENDED/DELETED/BANNED` (backend, real)); verification status (`UNVERIFIED/VERIFIED/EXPIRED` (frontend) vs `PENDING/UNDER_REVIEW/APPROVED/REJECTED/RESUBMIT` (backend)); audit log fields (`adminRole/category/previousValue/newValue` vs `entityType/entityId/oldValue/newValue`).
- **ID type**: every backend id is a UUID; frontend mock ids are not (see §4).
- **Nullability**: not yet comparable field-by-field for most domains since no real response has been consumed by any page yet — flag as a per-domain task during actual integration, not resolved here.
- **Pagination shape differs by domain** — see §7's dedicated table; not uniform across the API surface (some offset, some cursor).
- **No frontend service sends a security-sensitive field the backend would need to reject** — reconfirmed, still true, a genuinely reassuring finding carried forward from Phase 5.

Recommendation for all of the above: a thin per-domain **frontend mapper/adapter function** (`toFrontendX(backendResponse)`), not a backend contract change.

## 6. Storage migration requirements

| Location | Contents | Classification |
|---|---|---|
| `auth-token`, `dfx-user-data` (localStorage) | Real JWT + display-only user fields | **SAFE TO KEEP** (Phase 5A; already the production mechanism) |
| Profile photos (`URL.createObjectURL`) | Blob URL, lost on refresh | **DELETE DURING INTEGRATION** — replace with real upload + backend-served URL |
| Verification queue (`dfx-verification-queue-storage`) | **Mocked government ID data, doc numbers, image URLs** | **SECURITY-SENSITIVE / MUST MOVE TO BACKEND** — must never be a production persistence mechanism |
| `useOnboardingStore` (`onboardingStatus`) | Frontend-only progress flag | **TEMPORARY UI STATE** — documented, acceptable fallback until Profile integration provides a real status field; not a security concern |
| Notifications/messages/interests mock stores | In-memory or localStorage-backed mock arrays | **MUST MOVE TO BACKEND** as each domain integrates; none are security-sensitive today, just non-durable |
| Subscription/premium tier state | Local toggle, no persistence of real entitlement | **MUST MOVE TO BACKEND** — must come from `GET /subscriptions/me`, never a frontend toggle |
| Admin/Super Admin mock data (members, transactions, audit logs, feature flags) | Local `useState`/non-persisted store | **MUST MOVE TO BACKEND** as each screen integrates |

No file was moved or deleted in this stage — classification only.

## 7. Environment/API configuration

- **Current**: `NEXT_PUBLIC_API_BASE_URL` (added Phase 5A) is the only frontend env var, pointing to the Express backend (`http://localhost:4000/api/v1` locally). No `NEXT_PUBLIC_SUPABASE_*` variable exists or is needed — the frontend talks to Express, never to Supabase directly, which is the correct architecture per your instruction (frontend never touches `SUPABASE_SERVICE_ROLE_KEY` or Razorpay secrets).
- **Staging/production**: same single variable, repointed to the deployed Express host — no new variables anticipated for any domain in this map, since every backend response (including Razorpay's public `keyId`) is already returned by Express, never requiring a second frontend-held credential.
- Confirmed again: no secret has leaked into any `NEXT_PUBLIC_*` variable or frontend code path.

Per-domain pagination shapes (for implementers' reference):

| API | Backend pattern | Frontend today |
|---|---|---|
| Matches feed | Offset-string cursor, `limit` | Matches — same pattern already |
| Recommendations | None (top-N) | Matches (bare array) |
| Messages | Cursor (base64url `created_at\|id`) | None — must be added |
| Conversations | limit/offset | None today |
| Notifications | limit/offset, `unreadOnly` | None — flat array |
| Admin lists (members/verification/transactions/audit-logs) | page/pageSize | Client-side-only via `DataTable`, never sent as real params |

## 8. Authentication status — confirmed working

Verified live against the running backend and via the `proxy.ts` (formerly `middleware.ts`) route tests already performed in Stages 1–3:
- **Register → real backend session → `/onboarding`**: works (`POST /auth/register` returns a full usable session; no re-login required).
- **Login → `GET /auth/session` → role-aware routing**: works (`AuthProvider` verifies on every mount; `login()` routes by the backend-returned role).
- **MEMBER → cannot access ADMIN**: enforced (`AdminAuthGuard` requires `roles.includes('ADMIN'||'SUPER_ADMIN')`, backend-verified — confirmed via live test with a MEMBER-scope token).
- **MEMBER → cannot access SUPER_ADMIN**: enforced (`SuperAdminAuthGuard` requires `SUPER_ADMIN` specifically).
- **ADMIN → cannot access SUPER_ADMIN**: enforced by the same guard (ADMIN is not in its allow-list).
- **SUPER_ADMIN → allowed on both**: `PermissionEngine.canAccessAdmin('SUPER_ADMIN')` and `canAccessSuperAdmin('SUPER_ADMIN')` both true.

**No auth issue found — nothing to STOP and report here.** Auth was not modified in this stage.

## 9. Required frontend changes (per domain, for the eventual implementation stage — not built now)

Every domain in §2 needs: (a) a real fetch-based service replacing its current mock service/store internals, (b) loading state (most pages already have a loading pattern from React Query or local `isLoading`, reusable), (c) error state (most pages currently have **no error UI at all** for a failed fetch — mock services never fail; this is net-new for nearly every screen), (d) empty state (partially present for some list views, absent for others — must be audited per-screen during actual implementation, not enumerated exhaustively here), (e) pagination wiring where the backend paginates and the frontend currently doesn't (Messages, Conversations, Notifications, Admin lists — see §7 table).

## 10. UI changes required

**None identified as strictly required for API integration.** Per your instruction, the only UI-adjacent changes made so far (Phase 5A, already approved) were the removal of the admin/super-admin "Development Quick-Login" affordance — a logic element, not a design change. No further UI change is anticipated to be *required* by backend integration; every mismatch documented above is a data-layer concern (service/store replacement), not a layout/visual one. If a genuine UI correction turns out to be necessary once a specific domain is implemented (e.g., an error-state UI needs to be added where none exists), that will be identified and reported at that time rather than assumed here.

## 11. Recommended implementation order

1. **Profile** (recommended first — see §13)
2. Matching feed + Recommendations (depends on Profile data)
3. Interests (pick canonical store first)
4. Messaging + Notifications
5. Verification (requires the 3-level→1-level UI collapse — largest single rework)
6. Subscriptions + Payments (blocked on your currency decision and canonical-checkout decision)
7. Admin (Members → Verification review → Payments/read-only → Audit logs)
8. Super Admin (Feature flags first — closest-aligned; then Settings; Stats/Admin-CRUD/Permissions are net-new pages, lowest priority)

## 12. Risks/blockers

- **Interests**: 3 competing stores — integrating without first picking one risks wiring the wrong file or duplicating API calls.
- **Verification**: largest rework in the entire map — the 3-level frontend flow does not correspond to the backend's single-submission model; this is a UI/logic redesign question, not just a data-source swap, and should get its own dedicated decision before implementation.
- **Payments/Subscriptions**: blocked on two of your own still-open decisions — canonical checkout endpoint (PAY.001 vs SUB.003) and currency (USD vs INR, still `DECISION_REQUIRED`, unchanged since Phase 5).
- **Admin/Super Admin dead services**: risk of an implementer "finishing" `member.api.ts`/`payment.api.ts`/`settings.api.ts`/`verification.api.ts` instead of replacing the page's actual local state — call this out explicitly to whoever implements each screen.
- **No backend contract gaps found** — every mapped API in §2 already exists in the frozen backend; no `BACKEND CONTRACT GAP` to report this pass.

## 13. First implementation domain

**Recommendation: Profile.**
- Authentication is now real (Phase 5A complete), so Profile is the first domain that can be correctly scoped to "the logged-in user," not a hardcoded id.
- Profile is foundational — Matching, Interests, and the dashboard header/avatar all read from profile data (directly or via the `usr-current` fallback pattern flagged in §4).
- Onboarding currently persists nothing real; Profile integration is what gives onboarding a genuine backend-backed completion state instead of the current frontend-only `useOnboardingStore` flag.
- Photo upload is the only genuinely net-new (not just replace-the-mock) piece of work in this domain, and is self-contained enough not to block the rest of Profile.

Not implemented in this stage, per your explicit instruction.

---

**Acceptance criteria check**: every backend domain mapped (§2); mock sources identified (§3); dead services identified (§2, §4); duplicate stores identified (§4); request/response mismatches documented (§5); storage issues documented (§6); auth confirmed working (§8); no backend file changed; no UI redesign; no mock data deleted; no API integration started.

**STOP — awaiting your explicit approval before implementing Profile or any other domain.**
