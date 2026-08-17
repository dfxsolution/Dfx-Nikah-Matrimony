# Frontend API Integration Map

Companion to `docs/BACKEND-CONTRACT-FREEZE.md` and `docs/FRONTEND-MOCK-DATA-INVENTORY.md`. Audit only — no frontend or backend code was changed to produce this document.

## Master Table

| Frontend Screen | Current Data Source | Backend API | Request Mapping | Response Mapping | Auth | Status |
|---|---|---|---|---|---|---|
| Login/Register (`app/auth/*`) | `authService.ts` mock | `POST /auth/login`, `/register` | Compatible: `{email,password}` | Frontend expects bare `{token,user}`; backend wraps `{success,data:{token,refreshToken,expiresAt,user}}` — unwrap `data` | None | FRONTEND_MISMATCH (envelope) |
| Session/route guard | `AuthProvider` (localStorage `auth-token`/`dfx-user-data`) vs `middleware.ts` cookie check vs dead `MemberAuthGuard` | `GET /auth/session` | N/A | N/A | — | **DECISION_REQUIRED** — 3 disconnected mechanisms, see Auth Reconciliation |
| Admin/Super-Admin login | `authService.ts` (same mock, no password check) → `AuthProvider` | `POST /admin/auth/login`, `/super-admin/auth/login` | Compatible shape | Same envelope mismatch as above | None | **CRITICAL_BLOCKER** — login writes `auth-token`/`user-role` cookies; `AdminAuthGuard`/`SuperAdminAuthGuard` check `dfx-admin-session`/`dfx-super-admin-session` (a DIFFERENT, unused mock system) which **auto-creates a default session if absent** — direct navigation to `/admin/*`/`/super-admin/*` currently bypasses login entirely |
| Profile (`profileService.ts`) | `MOCK_MY_PROFILE` singleton | `GET/PATCH /profile/*` | `updateSection(section,data)` compatible with `PATCH /profile/:section` | Bare object vs `{success,data}` envelope; field set close but `email` excluded from backend's public-profile response (frontend's `getPublicProfile` doesn't distinguish) | Bearer | FRONTEND_MISMATCH (envelope + public/own field parity) |
| Photo upload | `URL.createObjectURL`, no real bytes | `POST /profile/photos/upload` (multipart) | **No real upload exists in frontend today** — must build multipart form submission from scratch | Backend returns a signed URL; frontend must not persist raw storage keys | Bearer | MISSING (frontend side) |
| Matches feed | `matchesService.ts`, cursor via `parseInt` offset string | `GET /matches/feed` | Compatible — both use an offset-style cursor string, `limit`, filters | `MatchFeedResponse{data,nextCursor,total}` — **matches backend shape almost exactly**, best-aligned area in the whole audit | Bearer | MATCH (closest of any screen) |
| Recommendations | `matchesService.getRecommendations()` — bare array | `GET /matches/recommendations` — also bare array in `data` (no `nextCursor`/`total`) | Compatible | Frontend expects bare array; backend wraps in `{success,data:[...]}` | Bearer | FRONTEND_MISMATCH (envelope only) |
| Send/accept/reject/withdraw interest, shortlist | 3 parallel stores (`interaction.store`, `interest.store`, `matchesService.sendInterest` no-op) | `POST /interests/send`, `/:id/accept`, `/:id/shortlist`, `DELETE /:id/reject`, `/:id/withdraw` | Frontend sends bare id; backend derives `fromUserId` from JWT already (compatible — frontend never sent a senderId to begin with) | Bare boolean vs envelope | Bearer | **DECISION_REQUIRED** — pick ONE frontend store as canonical before wiring; current 3-way split must not all be integrated |
| Conversations/messages | `chatService.ts`, no pagination on `getMessages` | `GET /messages/conversations` (limit/offset), `GET /messages/:conversationId` (**cursor**, base64url `created_at|id`) | Frontend has no pagination on message fetch at all — must add cursor param support | Discriminated union `ChatMessage` vs backend's flatter message shape — needs field-by-field reconciliation | Bearer | FRONTEND_MISMATCH (pagination missing, shape differs) |
| Voice messages | Not implemented in frontend at all | `POST /:conversationId/voice-upload-url`, `GET /:id/voice-url` | N/A | N/A | Bearer | MISSING (frontend side) |
| Notifications | `notificationService.ts`, bare array, no pagination | `GET /notifications` (limit/offset) | Frontend has no `limit`/`offset`/`unreadOnly` params today | Bare array vs envelope; `AppNotification` shape close to backend's `NotificationResponse` | Bearer | FRONTEND_MISMATCH (pagination + envelope) |
| Verification submission | `verification.store.ts` — **hardcoded `userId:'usr-current'`, hardcoded image URL, no real file input, faked `livenessVerified:true`** | `POST /verification/submit` (multipart) | Frontend sends no real files and a 3-level (`submitLevel1/2/3`) model vs backend's single combined submission | `VerificationDocument` (frontend, 2 incompatible variants exist) vs backend's `VerificationStatusResponse` — status enums don't match (`UNVERIFIED/VERIFIED/EXPIRED` vs `PENDING/UNDER_REVIEW/APPROVED/REJECTED/RESUBMIT`) | Bearer | **CRITICAL_BLOCKER** — must not carry the faked liveness/hardcoded-user-id pattern into any integration |
| Admin verification review | `verification.api.ts` (dead) vs `useVerificationStore` (live, hardcoded `reviewer:'Admin Operator'`) | `GET /admin/verification/pending`, `POST /admin/verification/:id/review` | Frontend hardcodes the acting admin's name instead of using the real logged-in admin | Two incompatible frontend DTOs for the same concept | Bearer, ADMIN/SUPER_ADMIN | BACKEND_MISMATCH — pick the live store, discard `verification.api.ts` |
| Premium/subscribe | `premium/page.tsx` local state (no request object at all) + 2 disconnected tier stores | See §Subscription/Payment Decision below | No request shape exists today to compare | No response shape exists today | Bearer | MISSING + **DECISION_REQUIRED** |
| Admin members list | `member.api.ts` (dead) + local `useState`, ids like `"#1001"`, `total:48290` hardcoded mismatch | `GET /admin/members` | `MemberFilterDTO` type exists but is never actually constructed/sent (`DataTable` filters client-side only) | Real backend already returns close to `MemberDTO` shape; **status values differ**: frontend has `PENDING_APPROVAL/BLOCKED/REPORTED/ARCHIVED`, DB only has `ACTIVE/SUSPENDED/DELETED/BANNED` | Bearer, ADMIN/SUPER_ADMIN | BACKEND_MISMATCH (status enum) |
| Admin member status change | Local `useState` mutation only, no API call | `PATCH /admin/members/:id/status` | Only `ACTIVE↔SUSPENDED` is actually wired in the UI — matches the real DB-valid transition | Bare `{success:true}` vs envelope | Bearer, ADMIN/SUPER_ADMIN | FRONTEND_MISMATCH (envelope only — otherwise closely aligned) |
| Admin transactions | `payment.api.ts` (dead, id `"tx-901"`) + local `useState` (ids `"tx-101"` etc — **2 different ID series for the same mock domain**), hardcoded ₹ prefix ignoring `currency` field | `GET /admin/payments/transactions` | N/A (read-only) | Currency handling must be fixed regardless of integration — see currency decision | Bearer, ADMIN/SUPER_ADMIN | BACKEND_MISMATCH + DECISION_REQUIRED (currency) |
| Admin refund | `handleRefund()` — local state only, "Issue Refund" button wired to nothing real | **No endpoint exists** (ADM.007 deferred to Payments) | N/A | N/A | — | DEFERRED |
| Admin audit logs | `useAdminStore.auditLogs`, non-persisted, "Filter Logs" button decorative | `GET /admin/audit-logs` | Frontend never sends `action`/`page`/`pageSize` filters (button is a no-op) | `AuditLogItem` fields close to backend's `AdminAuditLogItem` but frontend's `adminRole`/`category`/`previousValue`/`newValue` don't match backend's `entityType`/`entityId`/`oldValue`/`newValue` | Bearer, ADMIN/SUPER_ADMIN | BACKEND_MISMATCH |
| Admin subscriptions (plan mgmt) | Fully hardcoded array, "Edit Pricing"/"Add Tier" buttons decorative | **No endpoint exists** (not in SUP.001–005, no functioning UI requires it) | N/A | N/A | — | DEFERRED |
| Super Admin dashboard/stats | Fully static JSX, no data source | `GET /super-admin/stats` | N/A today | N/A today | Bearer, SUPER_ADMIN | MISSING (frontend side) |
| Super Admin feature flags | Local `useState`, inconsistent flag-object shape (some entries missing `id`) | `GET/PATCH /super-admin/feature-flags` | Frontend's `key`/`isEnabled`/`category` maps reasonably to backend's `flag`/`isEnabled`/`description` — **closest-aligned Super Admin screen** | Bare array vs envelope | Bearer, SUPER_ADMIN | FRONTEND_MISMATCH (minor — best candidate to integrate first) |
| Super Admin settings/security | 100% static JSX, buttons have no `onClick` at all | `GET/PATCH /super-admin/settings/business` | **No request object exists** — needs to be built from scratch; note the real `settings.api.ts`/`BusinessSettingsDTO` exist but are never imported by this page | N/A | Bearer, SUPER_ADMIN | MISSING (frontend side) |
| Super Admin admin-account management | **No page exists anywhere in the frontend** | `GET/POST/PATCH/DELETE /super-admin/admins*` | N/A | N/A | Bearer, SUPER_ADMIN | MISSING (frontend side, backend ready) |
| Super Admin permissions | No page exists | `GET /super-admin/permissions` (read-only) | N/A | N/A | Bearer, SUPER_ADMIN | MISSING (frontend side) |

---

## Authentication Reconciliation

**Finding, most severe of the whole audit**: the frontend has (at least) **three non-interoperating session mechanisms**, none wired to real Supabase Auth (no `createClient()` call exists anywhere in `src`):

1. **`AuthProvider.tsx`** (React Context) — the one actually reachable from every real login form (member, admin, super-admin all funnel through `useLoginMutation → authService.login → AuthProvider.login`). Writes `localStorage['auth-token']`, `localStorage['dfx-user-data']`, cookies `auth-token`/`user-role`. Backed by a mock service that doesn't check passwords for admin accounts.
2. **`MockAuthRepository` / `SessionManager` / `useMemberAuthStore` / `useAdminAuthStore` / `useSuperAdminAuthStore`** — a separate, scope-prefixed session system (`dfx-{member|admin|super-admin}-session`/`-refresh` in localStorage + matching cookies). **This is what `AdminAuthGuard`/`SuperAdminAuthGuard` actually check** — and it **auto-creates a default session if none exists** ("smooth dev experience" per its own comment), meaning direct navigation to `/admin/*` or `/super-admin/*` currently authenticates without any login at all.
3. **`MemberAuthGuard.tsx`** — defined, imports `useMemberAuthStore`, but is **not mounted anywhere** (dead code) — member routes are actually gated only by `middleware.ts`'s cookie check, which happens to check both `dfx-member-session` and `auth-token` (the only place any reconciliation between mechanisms 1 and 2 exists at all).
4. **`useAdminStore.activeRole`** — an unrelated "which role am I viewing as" UI toggle, never read by any guard.

**Required final architecture** (per the approved conceptual flow — none of this exists yet):
```
Frontend → Supabase Auth (real createClient, real signIn) → JWT
         → attached to every Express API call (Authorization: Bearer)
         → backend's requireAuth (already built, 4A–4J) does the real role lookup
```

**Recommendation, not yet executed**: (a) delete mechanism 2 and 3 entirely (dead/duplicate, never delete without your sign-off first), (b) replace mechanism 1's mock `authService`/`AuthProvider` internals with a real Supabase browser client + a call to the backend's `/auth/*` endpoints, (c) fix `middleware.ts` to check whatever the real single mechanism produces. This is integration work, not done in this audit.

## Request/Response Shape Compatibility — summary

- **Envelope mismatch is the single most common issue**: nearly every frontend service expects a bare array/object; the backend wraps everything in `{success,message,data}`. This is a mechanical, low-risk fix (unwrap `.data`) needed at every single integration point — not called out per-row above beyond the master table.
- **No frontend service currently sends a security-sensitive field the backend would need to reject** — a genuinely reassuring finding. Every `senderId`/`fromUserId`/`adminId`-equivalent field in the frontend's mock services is either absent entirely or a bare id already derivable from context; the backend's practice of deriving these from the JWT requires no frontend behavior change, only removing mock params that were never real requirements to begin with (e.g., `MockAuthRepository`'s `scope` field must never become a request field once real integration begins).
- Several domains have **more than one competing frontend implementation** for the same backend API (Interests: 3; Auth: 2 live + 1 dead; Verification: 2 DTOs; Premium: 2 tier stores) — each needs a canonical-implementation decision before wiring, or integration effort will target the wrong file.

## ID Type Reconciliation

Every backend id is a UUID. The frontend uses at least 7 different, mutually-incompatible mock id schemes across features (`usr_1001`, `m_001..m_008`, `"1".."6"`, `conv-N`/`m-N`/`u-N`, `n1..n3`, `vdoc-...`, `"#1001"`/`tx-101`/`tx-901`) — several bridged only by brittle substring-matching hacks (`id.includes('accepted')`, hardcoded index aliases like `'match-0'`/`'rec-1'`). **Recommendation**: none of this aliasing glue code should be preserved during integration — once real UUIDs flow from the backend, the mock id schemes and their bridging hacks should be deleted outright, not adapted.

## Pagination Reconciliation

| API | Backend pattern | Frontend today |
|---|---|---|
| Matches feed | Offset-string cursor, `limit` | **Matches** — same pattern, infinite-scroll ready |
| Recommendations | None (top-N only) | Matches (bare array) |
| Messages | Cursor (base64url `created_at\|id`) | **None** — needs to be added |
| Conversations | limit/offset | None today |
| Notifications | limit/offset, `unreadOnly` | **None** — flat array, no params sent |
| Admin members/verification-queue/transactions/audit-logs | page/pageSize | Client-side-only pagination via generic `DataTable` (fixed `pageSize=5`), never sent as real query params |

## Real-Time / Polling

Messaging and Notifications are both **REST + polling, Phase 1** (Realtime explicitly not implemented backend-side). The frontend today has **no polling implemented anywhere** (a commented-out `refetchInterval` was found in the notifications hook). **No specific interval is backend-mandated** — marking this **DECISION_REQUIRED** for whoever does the integration work, not guessed here.

## Storage/File Integration

| Flow | Current frontend | Required integration |
|---|---|---|
| Profile photos | `URL.createObjectURL` (no real upload) | Real `multipart/form-data` to `POST /profile/photos/upload`, display via the signed URL the backend returns — never construct/store a permanent URL client-side |
| Government ID / selfie | No real file input; hardcoded image URL; **entire mock verification queue, including doc numbers and image URLs, lives in localStorage** (`dfx-verification-queue-storage`) | Must be built from scratch as real multipart upload to `POST /verification/submit`; the localStorage pattern must be fully removed, not adapted — government documents must never be client-persisted |
| Voice messages | Not implemented in frontend | New: `POST /:conversationId/voice-upload-url` (get a signed upload URL) → PUT the audio bytes → reference it in `POST /:conversationId` |
| Admin document review | Frontend has hardcoded mock image URLs in the verification store | Must use the backend's short-lived (5-min) signed URLs, fetched per admin session — never a persisted/public URL |

## Verification Integration

Confirmed, concretely, everything Checkpoint 4F already flagged conceptually:
- Frontend implies a 3-level progressive flow (`submitLevel1PhoneEmail`/`Level2PhotoSelfie`/`Level3GovernmentId`); backend implements one combined submission. **Do not build the 3-level UI against the backend as-is** — collapse it onto the single state machine, or defer that redesign to a dedicated follow-up.
- Frontend **fakes `livenessVerified: true`** unconditionally on submission — this must never reach a real integration; the real field will read `false` until an actual liveness provider exists.
- Two incompatible status enums exist in frontend code for the same concept; reconcile onto the backend's `PENDING/UNDER_REVIEW/APPROVED/REJECTED/RESUBMIT` (+ app-level `NOT_STARTED`), discard the frontend's `UNVERIFIED/VERIFIED/EXPIRED` values which have no DB equivalent.
- `isVerified` must come only from the backend's derived value (`verification_documents.status='APPROVED'`) — no frontend code path should ever set it directly, and today none does (verification and `isVerified` are, at least, not directly coupled in the frontend's own code — the profile's `isVerified` field is a separate, unrelated mock).

## Subscription/Payment Integration Decision

Per your instruction, resolved only after inspecting the actual frontend (see audit above): **the `/premium` page has no request object, no service, and no store wired to it at all** — it is 100% local `useState` with zero backend touchpoints today. This means there is **no existing frontend contract to preserve or break** for checkout — a real integration starts from a blank slate here.

**Recommendation** (not yet executed, pending your approval): the canonical flow should be
```
Premium UI → POST /payments/intent → Razorpay order (orderId + keyId returned)
          → Razorpay Checkout (client-side JS modal, not yet integrated)
          → POST /payments/confirm (with razorpay_signature) AND/OR the Razorpay webhook
          → subscription becomes ACTIVE (atomic, idempotent, backend-verified)
          → GET /subscriptions/me reflects entitlement
```
`POST /subscriptions/upgrade` (SUB.003) should **NOT** become the integration target — it deliberately, permanently returns 503 (see Checkpoint 4I/4J), because its documented `{success,paymentUrl}` shape doesn't fit Razorpay Checkout's actual requirements (orderId+keyId, not a redirect URL). This is a recommendation, not a decision executed in this phase — SUB.003 was not modified or removed.

## Currency Decision — **DECISION_REQUIRED, not guessed**

Confirmed genuinely ambiguous, concretely:
- **USD ($)**: `(marketing)/pricing/page.tsx` (`$29`, `$49`), `(app)/premium/page.tsx` (`$19.99`).
- **INR (₹)**: `api/payment.api.ts` mock (`amount:2499, currency:'INR'`), `admin/subscriptions/page.tsx` (`₹1,499/mo`, `₹2,999/mo`), `admin/payments/page.tsx` (3 mock transactions in INR, **plus a hardcoded `₹` prefix concatenated in front of `tx.amount` regardless of the transaction's own `currency` field** — a real bug independent of backend integration), `admin/dashboard/page.tsx` (`₹14,80,000` KPI).
- **Mixed in one label**: `masterData.store.ts`'s financial-status filter options literally combine both (`'₹5L - ₹10L / $10k - $25k'`).
- **A third, unused axis**: `tenant.store.ts` declares per-tenant `supportedCurrencies`/`defaultCurrency` (`INR` default) that nothing above actually reads.
- Backend (Checkpoint 4I) picked **USD** as the authoritative charge currency, explicitly flagged as a documented gap, not a confirmed product decision.

**No currency change was made anywhere.** This remains marked `DECISION_REQUIRED` for you to resolve — the frontend itself does not establish one authoritative answer; it contains three inconsistent conventions.

## Admin Integration Map

Covered row-by-row in the Master Table above (Members, Verification, Transactions, Audit Logs, Subscriptions-deferred). Summary: real backend APIs exist and pass 211 tests for Members/Verification/Transactions/Audit-Logs; the frontend's own `member.api.ts`/`verification.api.ts`/`payment.api.ts`/`settings.api.ts` service-layer files that were clearly built for this purpose are **all dead code today** — every actual admin page manages its own local mock state instead of calling them. Integration means wiring the PAGES to real fetch calls, not "finishing" the existing `*.api.ts` files (though their shapes are a reasonable starting point for the request/response types).

## Super Admin Integration Map

SUP.001 (stats) and SUP.002 (admin CRUD)/SUP.003 (permissions) have **no frontend page at all** — net-new UI work, not integration of an existing mock. SUP.004 (feature flags) and SUP.005 (settings) have partial mock UI, SUP.004 being the closer match. Per your explicit instruction, **no new API was created** for CMS/AI-config/monitoring/backups/white-label/Islamic-config — confirmed again this pass that none of those pages map to any documented endpoint.

## Environment Architecture

**Frontend currently references zero `NEXT_PUBLIC_*` variables anywhere** — no `NEXT_PUBLIC_SUPABASE_URL`, no `NEXT_PUBLIC_SUPABASE_ANON_KEY`, no API base URL constant of any kind. The root `.env.example` documents backend-oriented secrets only (and even lists `JWT_SECRET`/`STRIPE_*` which the actual backend does not use — a stale/aspirational file, not a real contract). **This means the frontend has no live wiring to any backend host today** — establishing `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` is net-new integration work, not a fix to existing wiring.

**Critical**: `SUPABASE_SERVICE_ROLE_KEY` and `RAZORPAY_KEY_SECRET`/`RAZORPAY_WEBHOOK_SECRET` must never become `NEXT_PUBLIC_*` variables — confirmed the backend never returns them in any response (Checkpoint 4I), and the frontend has no current code path that would need them (only `keyId`, Razorpay's public identifier, is ever meant to reach the browser).
