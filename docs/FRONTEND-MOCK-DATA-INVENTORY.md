# Frontend Mock Data Inventory

Categories: **A** = must be replaced by a real backend API. **B** = static UI content that should remain static. **C** = configuration/master data. **D** = placeholder/demo content (fine to keep as-is for now, low priority to replace). **E** = no backend requirement (decorative/dead code — candidate for deletion, not integration).

## A — Must be replaced by backend API

| Source | What it fakes | Real API |
|---|---|---|
| `src/features/auth/api/authService.ts` + `AuthProvider.tsx` | Login/register/session | `POST /auth/login`, `/auth/register`, `GET /auth/session` |
| `src/features/profile/api/profileService.ts` (`MOCK_MY_PROFILE`) | Own profile, section updates, photo upload (`URL.createObjectURL`, no real bytes sent) | `GET/PATCH /profile/*`, `POST /profile/photos/upload` |
| `src/features/matches-core/api/matchesService.ts` (`MOCK_MATCHES`) | Discovery feed/recommendations | `GET /matches/feed`, `/matches/recommendations`, `/matches/:id` |
| `src/stores/interaction.store.ts`, `src/stores/interest.store.ts`, `matchesService.sendInterest` (3 parallel, disconnected implementations) | Send/accept/reject/withdraw interest, shortlist | `POST /interests/send`, `/:id/accept`, `/:id/shortlist`, `DELETE /:id/reject`, `/:id/withdraw` |
| `src/features/chat/api/chatService.ts` (`MOCK_CONVERSATIONS`) | Conversations/messages | `GET /messages/conversations`, `/:conversationId`, `POST /:conversationId` |
| `src/features/notifications/api/notificationService.ts` | Notification list/read state | `GET /notifications`, `/unread-count`, `POST /mark-all-read`, `PATCH /:id/read` |
| `src/stores/verification.store.ts` + `mockVerificationAdapter.ts` | Identity verification submission/status/admin review — **also stores mocked government-ID data in localStorage** | `POST /verification/submit`, `GET /verification/status`, `GET/POST /admin/verification/*` |
| `app/(app)/premium/page.tsx` local state, `useSubscriptionStore`, `usePremiumStore` | Plan display, "subscribe" | `GET /subscriptions/plans`, `GET /subscriptions/me`; canonical checkout is `POST /payments/intent`+`/confirm` (see integration map — **not** `/subscriptions/upgrade`) |
| `src/api/member.api.ts`, `src/app/admin/members/page.tsx` local state | Admin member list/status | `GET /admin/members`, `GET /admin/members/:id`, `PATCH /admin/members/:id/status` |
| `src/api/verification.api.ts` (unused, dead) + `useVerificationStore` (actually used) | Admin verification queue/review | `GET /admin/verification/pending`, `POST /admin/verification/:id/review` |
| `src/api/payment.api.ts`, `src/app/admin/payments/page.tsx` local state | Admin transactions list, refund | `GET /admin/payments/transactions` (read-only — no refund endpoint exists yet, ADM.007 deferred) |
| `src/app/admin/audit-logs/page.tsx` (`useAdminStore.auditLogs`, non-persisted) | Audit log list | `GET /admin/audit-logs` |
| `src/api/settings.api.ts` (unused, dead) + `src/app/admin/settings/page.tsx` local state | Business settings | `GET/PATCH /super-admin/settings/business` |
| `src/app/super-admin/feature-flags/page.tsx` local state | Feature flags | `GET/PATCH /super-admin/feature-flags` |
| N/A — no frontend page exists | Super Admin stats, admin-account CRUD | `GET /super-admin/stats`, `GET/POST/PATCH/DELETE /super-admin/admins*` — **frontend has no UI for this at all today** |

## B — Static UI content, should remain static

- `src/app/(marketing)/*` (landing, pricing display copy, how-it-works, contact) — marketing copy, not a data-integration concern.
- Feature-flag/security/settings page **headings and descriptive copy** ("Global MFA Rules, Failed Login Lockouts...") — the copy itself is fine; only the underlying toggle state needs a real backend.

## C — Configuration/master data

- `src/stores/masterData.store.ts` (financial-status bands, mixing ₹/$ in one label — see currency decision) — candidate for `GET /master-data/{entity}` (MD.002, deferred, not in SUP.001–005).
- `master_data_countries` table already exists (3B) with no endpoint built yet (MD.001, deferred).
- `src/stores/tenant.store.ts` (`supportedCurrencies`, `defaultCurrency`, multi-tenant white-label config) — no backend concept of "tenant" exists anywhere in the validated schema; likely out of scope entirely unless multi-tenancy is a real, separately-scoped future requirement.

## D — Placeholder/demo content (low priority)

- `src/lib/mock/users.ts`, `src/lib/mock/matches.ts`, `src/lib/mock/notifications.ts` — seed data for the mocks above; deleted naturally once A-category services are replaced.
- Admin dashboard KPI cards (`admin/dashboard/page.tsx`), reports page (`admin/reports/page.tsx`, exports **fabricated** CSV rows unrelated to any real data) — no SUP.*/ADM.* endpoint backs these; defer.

## E — No backend requirement (decorative/dead code)

- `src/components/auth/MemberAuthGuard.tsx` + `src/stores/auth/memberAuth.store.ts` + `src/repositories/auth/MockAuthRepository.ts` + `src/services/auth/SessionManager.ts` — an entire parallel auth system, **not mounted anywhere**, superseded by `AuthProvider.tsx`. Recommend deletion rather than integration (see Authentication Reconciliation).
- Non-functional buttons with no `onClick` at all: `admin/subscriptions` "Add New Tier"/"Edit Pricing & Features", `admin/audit-logs` "Filter Logs", `super-admin/settings` maintenance-mode toggle, `super-admin/security` "Enforce Admin MFA" toggle, `admin/members` profile-approval Approve/Reject (per Checkpoint 4H's own finding).
- `src/stores/premium.store.ts` (`usePremiumStore`) — appears to be an orphaned duplicate of `useSubscriptionStore`; confirm no consumer before deleting.
- `src/domain/subscription/types.ts` / `src/domain/payment/types.ts` / `src/domain/verification/types.ts` (the `VerificationDocumentDTO` variant) / `src/domain/member/types.ts` — type-only definitions with no live service implementing them; superseded by the shapes actually used in the wired stores/services. Reconcile onto ONE contract before integration, don't keep both.
