# Phase 5A — Frontend Auth Migration Plan (Audit Only)

Status: **AUDIT COMPLETE — NOT IMPLEMENTED.** No frontend or backend files were modified to produce this document. This document exists to be reviewed and explicitly approved before any code changes begin.

Scope note: this covers the frontend only. Backend auth endpoints (`/auth/*`, `/admin/auth/login`, `/super-admin/auth/login`) are already frozen and validated (211/211 tests) per `docs/BACKEND-CONTRACT-FREEZE.md`; nothing about them changes here.

---

## 1. Current authentication mechanisms (3, non-interoperating)

**Mechanism A — `AuthProvider` (the one actually driving member/admin/super-admin *login forms*)**
`src/providers/AuthProvider.tsx`, mounted globally via `src/providers/index.tsx:20` → `src/app/layout.tsx:38`.
- Fully mock. `login()` (lines 65-104) accepts whatever token/user object it's handed by `authService`, writes it to `localStorage` (`auth-token`, `dfx-user-data`) and to cookies (`auth-token`, `user-role`), then redirects by role.
- `authService.ts` (`src/features/auth/api/authService.ts`) never calls the real backend — it fabricates tokens (`mock-jwt-token-*`) and matches emails against a hardcoded `mockAdminUsers` list.
- All three login pages (member, admin, super-admin) funnel through this same mechanism via `useLoginMutation`.

**Mechanism B — `adminAuth.store` / `superAdminAuth.store` + `MockAuthRepository` + `SessionManager` (the one actually driving the *route guards*)**
`src/stores/auth/adminAuth.store.ts`, `src/stores/auth/superAdminAuth.store.ts`, `src/repositories/auth/MockAuthRepository.ts`, `src/services/auth/SessionManager.ts`.
- Used by `AdminAuthGuard`/`SuperAdminAuthGuard`, mounted in `src/app/admin/layout.tsx:38` and `src/app/super-admin/layout.tsx:37`.
- Independent localStorage keys (`dfx-admin-session`, `dfx-super-admin-session`, refresh variants) and independent cookies read by `middleware.ts`.
- **Never populated by the actual login forms** — the login pages don't call these stores' `login()` at all (Mechanism A owns login).
- **`MockAuthRepository.getCurrentSession()` (`MockAuthRepository.ts:58-75`) auto-creates and persists a full mock session from a hardcoded user object if none exists.** This is the confirmed bypass: any browser visiting `/admin/*` or `/super-admin/*` with zero prior login gets a self-manufactured valid session.

**Mechanism C — `MemberAuthGuard` / `memberAuth.store` / (also `MockAuthRepository`+`SessionManager`)**
`src/components/auth/MemberAuthGuard.tsx`, `src/stores/auth/memberAuth.store.ts`.
- Same auto-session-creation logic as Mechanism B, scoped to `MEMBER`.
- **Confirmed dead code** — not imported by any layout (`src/app/(app)/layout.tsx` uses `DashboardLayout` + Mechanism A instead). Carries the bypass logic but is currently unreachable.

**Root `middleware.ts`** (`src/middleware.ts`) is a fourth actor, but not an independent mechanism — it only checks for the *presence* of cookies set by Mechanisms A and B (`dfx-admin-session`, `dfx-super-admin-session`, `dfx-member-session`/`auth-token`). It performs no JWT verification (no signature/expiry check) — consistent with none of these cookies ever containing a real Supabase-issued JWT today.

**Net effect:** admin/super-admin routes are gated by Mechanism B, which nothing in the real login flow ever writes to, and which self-provisions a session on first touch. Direct navigation to `/admin` or `/super-admin` bypasses login entirely.

---

## 2. Exact auth-related files

| File | Role |
|---|---|
| `src/providers/AuthProvider.tsx` | Mechanism A context; login/logout/session read |
| `src/features/auth/api/authService.ts` | Mock login/register (no backend call) |
| `src/features/auth/hooks/useAuthMutations.ts` | Wires forms → authService → AuthProvider |
| `src/features/auth/components/LoginForm.tsx` | Member login UI |
| `src/features/auth/components/RegisterForm.tsx` | Register UI |
| `src/app/auth/login/page.tsx` | Member login page |
| `src/app/auth/register/page.tsx` | Register page |
| `src/app/admin/login/page.tsx` | Admin login page (dev quick-login autofill) |
| `src/app/super-admin/login/page.tsx` | Super Admin login page (dev quick-login autofill) |
| `src/app/admin/layout.tsx` | Mounts `AdminAuthGuard` |
| `src/app/super-admin/layout.tsx` | Mounts `SuperAdminAuthGuard` |
| `src/app/(app)/layout.tsx` + `DashboardLayout.tsx` | Member area shell, uses Mechanism A via `useAuth()` |
| `src/components/auth/AdminAuthGuard.tsx` | Mechanism B guard |
| `src/components/auth/SuperAdminAuthGuard.tsx` | Mechanism B guard |
| `src/components/auth/MemberAuthGuard.tsx` | Mechanism C guard (dead) |
| `src/stores/auth/adminAuth.store.ts` | Mechanism B store (admin) |
| `src/stores/auth/superAdminAuth.store.ts` | Mechanism B store (super admin) |
| `src/stores/auth/memberAuth.store.ts` | Mechanism C store (dead) |
| `src/repositories/auth/MockAuthRepository.ts` | **Contains the auto-session bypass** |
| `src/repositories/auth/IAuthRepository.ts` | Interface for the above |
| `src/services/auth/SessionManager.ts` | localStorage/cookie read-write for Mechanism B/C |
| `src/middleware.ts` | Cookie-presence route protection, no JWT verification |

## 3. Auth-related localStorage/sessionStorage keys

| Key | Storage | Written by | Read by |
|---|---|---|---|
| `auth-token` | localStorage + cookie | `AuthProvider.tsx:71,72` | `AuthProvider.tsx:41`; `middleware.ts:51` (cookie) |
| `dfx-user-data` | localStorage | `AuthProvider.tsx:89` | `AuthProvider.tsx:42` |
| `user-role` | cookie only | `AuthProvider.tsx:78` | `middleware.ts` (indirectly) |
| `dfx-member-session` / `dfx-member-refresh` | localStorage (+cookie) | `SessionManager.ts:15-16` | `SessionManager.ts`; reachable only via dead Mechanism C |
| `dfx-admin-session` / `dfx-admin-refresh` | localStorage (+cookie) | `SessionManager.ts:15-16` via `adminAuth.store` | `SessionManager.ts`; cookie read by `middleware.ts:49` |
| `dfx-super-admin-session` / `dfx-super-admin-refresh` | localStorage (+cookie) | `SessionManager.ts:15-16` | `SessionManager.ts`; cookie read by `middleware.ts:50` |

No sessionStorage usage exists for auth. No government IDs, verification documents, access-token-as-JWT, or service-role keys are stored in these specific keys (separately flagged in `FRONTEND-MOCK-DATA-INVENTORY.md` that verification documents ARE mis-stored in a different localStorage key — out of scope for this specific plan, tracked under Verification integration).

## 4. Auth-related Zustand stores

`adminAuth.store.ts`, `superAdminAuth.store.ts`, `memberAuth.store.ts` — identical shape (`{user, session, isAuthenticated, isLoading, error, login(), logout(), initializeSession()}`), no Zustand `persist` middleware (persistence delegated to `SessionManager`'s raw localStorage/cookie calls). None currently populated by real login.

## 5. Auth providers

Only one is actually mounted and driving the visible login UX: `AuthProvider.tsx` (React Context, not Zustand).

## 6. Route guards

- `AdminAuthGuard` — mounted, checks Mechanism B, auto-creates session if absent.
- `SuperAdminAuthGuard` — mounted, checks Mechanism B, auto-creates session if absent.
- `MemberAuthGuard` — exists, unmounted/dead.
- Member area (`(app)` route group) is actually protected only by `middleware.ts` cookie-presence check + `AuthProvider`'s client-side `useAuth()` state — i.e., by Mechanism A, not by any guard component.

## 7. Current login flow (member)

`LoginForm` → `useLoginMutation` → `authService.login()` (mock, fabricates token) → `AuthProvider.login()` (writes localStorage/cookies, redirects by role read out of the fabricated response). No Supabase Auth call, no Express `/auth/login` call anywhere.

## 8. Current logout flow

`AuthProvider.logout()` clears `auth-token`/`dfx-user-data` + cookies, redirects to `/auth/login`. Separately, `adminAuth.store.logout()`/`superAdminAuth.store.logout()` clear the Mechanism B keys/cookies, invoked from the admin/super-admin layout's own logout buttons. No real session is ever terminated server-side (no call to `/auth/logout`) because no real session was ever established.

## 9. Current admin login flow

Same as §7 (Mechanism A) — the admin login *page* is cosmetically distinct (pre-filled dev credentials, "Development Quick-Login" button) but submits through the identical `authService.login`/`AuthProvider.login` path as the member form. It does not touch `adminAuth.store` at all. Meanwhile the *guard* protecting `/admin/*` checks Mechanism B, which this login never populates — the guard's own auto-session fallback is what actually lets the page render.

## 10. Current super-admin login flow

Identical pattern to §9, scoped to super admin.

## 11. Current registration flow

`RegisterForm` → `authService.register()` (mock, fabricates user id/token, `isVerified:false`) → `AuthProvider.login()` directly (no re-login required) → redirect to `/onboarding`. No Supabase Auth account is created; no backend call occurs.

## 12. Password reset flow

**Does not exist.** `LoginForm.tsx` links to `/auth/forgot-password`; `middleware.ts` lists `/auth/forgot-password` and `/auth/reset-password` as exempt "auth routes" — but no page files exist at either path. Backend already exposes `POST /auth/password-reset/request` and `/confirm` (frozen, tested) with no frontend consumer at all today.

## 13. Supabase Auth usage in frontend

**None.** No `@supabase/supabase-js` dependency, no `createClient` call, no `NEXT_PUBLIC_SUPABASE_*` env var anywhere in the frontend. This is 100% net-new integration work, not a fix to something partially wired.

## 14. Backend auth API usage from frontend

**None currently.** The backend already exposes (frozen, tested, per `BACKEND-CONTRACT-FREEZE.md`):
`POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh`, `GET /auth/session`, `POST /auth/password-reset/request`, `POST /auth/password-reset/confirm`, `POST /admin/auth/login`, `POST /super-admin/auth/login`.
Zero of these are called anywhere in the current frontend.

## 15. Files to remove / reuse / modify, and risk of each change

| File | Action | Risk |
|---|---|---|
| `src/providers/AuthProvider.tsx` | **Modify** — replace mock token handling with a real Supabase Auth session (via `@supabase/supabase-js` client) + Express JWT verification via `GET /auth/session`; keep the existing context shape (`user`, `isAuthenticated`, `isLoading`, `login`, `logout`) so consuming components (`DashboardLayout`, etc.) don't need to change their call sites | Medium — central, but interface-preserving |
| `src/features/auth/api/authService.ts` | **Modify** — replace mock `login`/`register` bodies with real calls to `POST /auth/login` / `POST /auth/register` (or Supabase client + backend session exchange, per Step 2 architecture decision); add `logout`, `refresh`, password-reset functions | Medium |
| `src/features/auth/hooks/useAuthMutations.ts` | **Modify** — minor, to match new service return shape | Low |
| `src/app/admin/login/page.tsx`, `src/app/super-admin/login/page.tsx` | **Modify** — remove hardcoded dev-credential prefill and "Development Quick-Login" button (mock-only affordance incompatible with real auth); keep visual design otherwise | Low-Medium (must preserve UI per Step 11) |
| `src/components/auth/AdminAuthGuard.tsx`, `SuperAdminAuthGuard.tsx` | **Modify** — validate the real session from `AuthProvider`/backend (scope check via server-verified role, not `MockAuthRepository`) instead of Mechanism B; must redirect to login, never auto-create a session | High — this is the actual security fix; needs careful test-matrix coverage (Step 10) before considered done |
| `src/repositories/auth/MockAuthRepository.ts`, `src/services/auth/SessionManager.ts` | **Delete** (after guards no longer depend on them) | Medium — must confirm zero remaining callers first |
| `src/stores/auth/adminAuth.store.ts`, `superAdminAuth.store.ts` | **Delete or repurpose** as a thin read-view over the single real session, not an independent login mechanism | Medium |
| `src/components/auth/MemberAuthGuard.tsx`, `src/stores/auth/memberAuth.store.ts` | **Delete** — confirmed dead, no functional loss | Low |
| `src/middleware.ts` | **Modify** — still fine to do a lightweight presence/shape check for redirect UX, but must not be the security boundary; real authorization stays server-side (Express + RLS/scope checks) per backend contract | Medium — must not become "the" auth check, only a UX redirect |
| `src/app/auth/register/page.tsx`, `RegisterForm.tsx` | **Modify** — wire to real `POST /auth/register`, preserve direct-to-onboarding behavior since backend already returns a usable session token on register | Low-Medium |
| New: `/auth/forgot-password`, `/auth/reset-password` pages | **Create** (currently dangling links/middleware entries with no page) — backend endpoints already exist and are tested | Low, additive only |
| `docs/BACKEND-CONTRACT-FREEZE.md`, backend `/auth/*` routes | **No change** | None — explicitly frozen |

---

## Step 2 — Proposed single auth architecture (for approval, not yet implemented)

```
Frontend (login/register forms)
   → Supabase Auth (frontend client, anon key only) establishes session
        OR → Express POST /auth/login /auth/register (issues token per existing contract)
   → JWT stored by AuthProvider (httpOnly-preferred cookie if feasible under Next.js app router; falls back to the existing localStorage+cookie pattern if httpOnly isn't practical without a backend session endpoint)
   → Every subsequent API call sends `Authorization: Bearer <jwt>`
   → Express verifies JWT (existing `requireAuth` middleware, already tested)
   → Express looks up `user_roles.scope` / `admin_users.is_active` server-side (already implemented, frozen)
   → Frontend AuthProvider calls `GET /auth/session` to obtain the server-verified `{user, roles, isVerified}` payload — this, not any locally-stored role string, is what `AdminAuthGuard`/`SuperAdminAuthGuard` check
```

Single source of truth: the backend-verified `GET /auth/session` response. `isAdmin`/`isSuperAdmin`/`isVerified`/`isPremium` in the frontend become **derived display values** from that response, never independently decided or trusted from stale localStorage.

This is a proposal only — exact mechanism (frontend calling Supabase Auth directly vs. exclusively through Express `/auth/*`) is a decision for the approval step, since the backend already fully implements `/auth/*` as the entry point (registration creates the Supabase Auth user server-side). Recommendation: **route all auth actions through the existing Express `/auth/*` endpoints** rather than adding a second, parallel frontend→Supabase-Auth-direct path — this matches the already-frozen contract and avoids the frontend needing any Supabase key at all beyond what's necessary.

---

## 9 (cont'd). Backend endpoints involved

`POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh`, `GET /auth/session`, `POST /auth/password-reset/request`, `POST /auth/password-reset/confirm`, `POST /admin/auth/login`, `POST /super-admin/auth/login`. All already implemented, tested, frozen — no backend change anticipated for Phase 5A. If any turn out to be insufficient during implementation, that will be reported separately rather than silently patched.

## 10. Security risks (current, pre-fix)

1. **CRITICAL — Route bypass**: `/admin/*` and `/super-admin/*` are reachable with zero authentication via the `MockAuthRepository` auto-session fallback.
2. No real credential verification occurs anywhere in the frontend today — any email/password combination not matching the special-cased mock list is treated as a valid generic login.
3. `middleware.ts` trusts cookie *presence*, not cookie *validity* — a hand-crafted cookie would also bypass it (moot today since nothing is cryptographically real yet, but must not persist in the corrected architecture).
4. Admin/Super-admin login pages ship hardcoded credentials and a one-click "dev login" button — must not reach anything resembling a production build.
5. Two independent state stores per role (Mechanism A holds what the login form wrote; Mechanism B/C hold an unrelated fabricated session) — until unified, any partial fix risks leaving one path still bypassable.

## 11. Test plan (to run once implemented, not yet executed)

Exact matrix from your Step 10, to be executed manually + where practical via integration tests, for MEMBER / ADMIN / SUPER_ADMIN / unauthenticated across `/home`, `/onboarding`, `/admin`, `/super-admin`. Critical negative test: **direct URL navigation to `/admin` or `/super-admin` with a clean browser profile (no prior login) must redirect to the respective login page and must NOT create any session, cookie, or localStorage key.** This specific negative case is the regression test for the bug being fixed and should be the first one run.

## 12. Migration risks

- Guard rewrite (`AdminAuthGuard`/`SuperAdminAuthGuard`) is the highest-risk single change — must not be shipped without the negative-bypass test passing.
- Deleting `MockAuthRepository`/`SessionManager`/Mechanism B stores must happen only after confirming (via search) zero remaining imports, to avoid runtime errors in code not yet identified.
- Preserving existing visual design while removing the dev-quick-login affordance requires care not to leave orphaned UI state (buttons bound to now-removed handlers).
- Registration's "no re-login required" behavior depends on the backend's register response already containing a usable session token — confirmed present in the existing contract (`AuthTokenResponse`), so no backend change is anticipated here, but this should be explicitly re-verified against a live call during implementation, not assumed.
- Onboarding-status redirect logic in `DashboardLayout.tsx:52-57` currently depends on locally-known state; must be re-verified it still receives compatible fields once `AuthProvider` is backed by the real `/auth/session` response shape.

---

**STOP — awaiting explicit approval of this plan before any implementation begins.** No frontend or backend code has been modified. No git commit/push has occurred. `main` is untouched.
