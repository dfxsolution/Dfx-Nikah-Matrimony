# CHECKPOINT 4G — Subscriptions

## Pre-coding audit
Reviewed `docs/API-REQUIREMENTS.md` (SUB.001–004), the validated `subscription_plans`/`subscriptions`/`transactions` schema (migration `20260812000700`), and the frontend's Premium/subscription surfaces: `src/app/(app)/premium/page.tsx`, `src/stores/premium.store.ts`, `src/lib/permissions/subscriptionGuard.ts` + `permissionEngine.ts`, `src/features/subscription/store/useSubscriptionStore.ts`, `src/domain/subscription/types.ts`, `src/app/admin/subscriptions/page.tsx`. No subscription-history UI or requirement was found anywhere — confirmed by absence, not assumed.

## 1. Exact Subscription APIs
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/subscriptions/plans` | None (public) | SUB.001 |
| GET | `/subscriptions/me` | Bearer | SUB.002 |
| POST | `/subscriptions/upgrade` | Bearer | SUB.003 — validates only; no payment gateway exists (see §11) |
| POST | `/subscriptions/cancel` | Bearer | SUB.004 |

No endpoint invented beyond the documented four. No `/subscriptions/history` endpoint was added — not documented anywhere, no frontend UI references it (404 test-asserted).

## 2. Subscription States
Used the DB's existing CHECK-constrained states exactly: `ACTIVE`, `CANCELLED`, `EXPIRED`, `PAUSED` (no invented states). Added one **app-level** value, `'NONE'`, for "no subscription row exists at all" — never persisted, only used in the API response when `findLatestOwnSubscription` returns nothing.

Entitlement rule (`subscription.mapper.ts isEntitled()`), computed server-side every time, never trusting a stored status alone:
- `ACTIVE` **and** (no `expiry_date` **or** `expiry_date` ≥ today) → entitled
- `CANCELLED` **and** `expiry_date` set and ≥ today → entitled (grace period)
- everything else (`EXPIRED`, `PAUSED`, `CANCELLED` with no/past `expiry_date`, stale `ACTIVE` past its own `expiry_date`) → not entitled

**Cancellation behavior (instruction #13) — CONFIRMED by product owner, 2026-08-13**: **cancellation at period end**. `auto_renew` turns off immediately, `status` becomes `CANCELLED` immediately, but premium entitlement remains available until `expiry_date`:
```
ACTIVE
  ↓ (user cancels)
CANCELLED  ──── premium entitlement remains available ────
  ↓                                                         ↓
  (time passes)                                    expiry_date reached
  ↓                                                         ↓
still CANCELLED, still entitled                    no premium entitlement
```
Test-verified: `isPremium` stays `true` immediately after cancelling a subscription with a future `expiry_date`; a `CANCELLED` row with a past/absent `expiry_date` is not entitled. Premium access is never immediately removed on cancellation while `expiry_date` is still in the future.

**Renewal (instruction #12)**: not implemented — no renewal/cron system exists, none was documented as required. Not invented.

## 3. Entitlement Architecture
```
Authenticated User (JWT-derived, never trusted from a request field)
      ↓
subscriptions row (latest by created_at, RLS-scoped read)
      ↓
isEntitled(status, expiry_date)  — server-computed every read
      ↓
Profile.isPremium / Matching.isPremium
```
Never reads `isPremium`/`plan`/`subscriptionTier` from any client input — no such field exists anywhere in this module's request schemas. `getEntitlementForUsers()` (in `subscription.service.ts`) is the single shared primitive both Profile and Matching call, replacing the hardcoded `isPremium: false` placeholders from Checkpoints 4B/4C — mirroring exactly how 4F wired `isVerified`.

## 4. Premium Feature Enforcement
Scope discipline: the only documented/required premium surface in this checkpoint is the `isPremium` field itself (Profile/Matching responses). Server-side gating of specific premium *actions* was **not** added to Messaging/Interests/Matching in this checkpoint — Checkpoint 4D already explicitly decided messaging is not premium-gated (nothing documented requires it), and retroactively changing that would be an undocumented redesign of an already-approved module.

**FRONTEND-ONLY PREMIUM GATES (confirmed status, carried forward to Payments/Entitlement integration)** — these are enforced ONLY in the browser today, not securely premium-gated by the backend:
- Unlimited likes (`subscriptionGuard.ts` / `permissionEngine.ts` — `UNLIMITED_LIKES`)
- Direct messaging (`DIRECT_MESSAGE`/`canMessage`) — 4D's messaging endpoints do not check subscription tier
- Who-liked-me (`WHO_LIKED_ME`)
- Advanced filters (`ADVANCED_FILTERS`)
- Stealth privacy, AI compatibility analysis, priority support (same files, same status)

A user bypassing the frontend (calling the API directly) can use every one of these today regardless of tier. This is explicitly **not** claimed as secure — flagged here again in §10 and must not be misrepresented as already premium-gated.

## 5. Database Changes (1 migration, additive)
`20260813000100_subscription_status_visibility.sql` — real gap found: `subscriptions` RLS had only "Users view own subscription" and "Admins view all subscriptions." A member's own RLS-scoped client could not read *any* other member's subscription row at all, so Profile's public-profile view and Matching's feed/detail had no way to compute another user's premium badge. Added `"Members view subscription status of visible profiles"` reusing the existing `is_profile_visible_to()` helper (same pattern as 4F's verification-status policy). Row visibility only — `findEntitlementForUsers()` in `subscription.repository.ts` is the sole place that projects columns for another user's row, always `user_id, status, expiry_date` alone, never `plan_id`/`billing_cycle`/`cancellation_reason`/`cancelled_by`/`auto_renew`. Reset → linted (clean) → full regression re-run before and after.

No other schema changes: `subscription_plans`/`subscriptions`/`transactions` were used exactly as validated since Checkpoint 3B.

## 6. Security/IDOR Results
- Member sees only their own subscription via `/subscriptions/me` (test: Member A has an active sub, Member B still sees `null`).
- Member cannot read another member's `subscriptions` row directly via PostgREST (RLS denies — not "visible" to each other absent an accepted interest/approved profile).
- Anon denied entirely on `subscriptions`.
- Member cannot `UPDATE` another member's subscription row (no member-scoped UPDATE policy exists at all on `subscriptions` — only admin).
- Member cannot modify `subscription_plans.price_monthly` (no member UPDATE policy/grant).
- Member cannot `INSERT`/mark a `transactions` row successful (no member INSERT policy; service-role-only by design).
- `isPremium` cannot be set by sending `isPremium`/`subscriptionTier`/`paymentSuccess` in any request body anywhere in this API surface — verified directly (profile PATCH ignores unknown fields; upgrade's zod schema strips them; the field is never read from input in any service function).
- Invalid JWT rejected (401) on every protected route.
- Cancel/upgrade never trust a `userId`/`subscriptionId` from the request body — always the caller's own latest row, looked up server-side.

## 7. Concurrency Results
5 simultaneous cancel requests on the same subscription → exactly 1 success (200), 4 conflicts (409); final DB state is `CANCELLED` exactly once, never double-cancelled or left ambiguous — enforced via the same `.eq('status', 'ACTIVE')` optimistic-concurrency pattern used for 4F's admin review.

## 8. Automated Test Results
**139/139 pass** (116 existing + 23 new subscription tests), all against real local Supabase, covering testing-matrix items A–L (plan listing/filtering, current subscription, ownership, active/expired entitlement, cancellation behavior, subscription-history absence, IDOR, premium-escalation attempts, invalid JWT, and full cross-domain regression including a live Matching-feed assertion that `isPremium` is genuinely server-computed).

A real bug was found and fixed during this run (not a test-logic error): `isEntitled()` initially treated any `ACTIVE` row as entitled regardless of `expiry_date`, so a stale `ACTIVE` row past its own expiry (no cron exists to flip it promptly) incorrectly kept granting premium access. Fixed to check `expiry_date` for both `ACTIVE` and `CANCELLED` before granting entitlement; the lazy-flip-on-read (`/subscriptions/me`) is a separate, best-effort persistence step, not the entitlement source of truth.

## 9. Swagger Results
45 total documented paths (up from 41 at end of 4F); all 4 subscription paths present; `Subscriptions` tag added; `/api/docs` serves 200 (verified against a running server, not just spec generation).

## 10. Frontend Compatibility Findings
1. Frontend's `permissionEngine.ts`/`subscriptionGuard.ts` gate several premium actions (unlimited likes, direct messaging, who-liked-me, advanced filters, stealth privacy, AI compatibility) that have no corresponding server-side enforcement yet — only `isPremium` itself is now real. Integration will need a decision on whether/which of these become backend-enforced gates, and in which module.
2. Frontend's `SubscriptionTier` includes `PLATINUM` and `ADMIN` as tiers; the backend's entitlement model here is binary (entitled/not) sourced from `subscription_plans.name`, with no tier-specific capability matrix implemented — `PLATINUM`-only capabilities (`SEE_CONTACT_INFO` in `permissionEngine.ts`) are not distinguished from `GOLD` server-side.
3. Frontend has two parallel, disconnected premium-state stores (`src/stores/premium.store.ts` and `src/features/subscription/store/useSubscriptionStore.ts`), both client-side/mock, both defaulting to `FREE` — neither is wired to any backend call today; this checkpoint does not integrate either, per scope.
4. `SUB.003`'s documented response (`{success, paymentUrl}`) cannot be produced honestly without a real payment gateway — see §11.
5. No subscription-history UI/requirement exists anywhere audited; consistent with not implementing one.

## 11. Payment Boundary
Explicitly NOT implemented: Razorpay/Stripe integration, payment orders, webhooks, or any code path that marks a subscription `ACTIVE` as a result of an API call. `POST /subscriptions/upgrade` validates the plan and billing cycle, then calls a clean `PaymentGatewayProvider` abstraction (`subscription.provider.ts`, mirroring 4F's `LivenessProvider` pattern) whose only implementation (`NotConfiguredPaymentGateway`) honestly reports `{available: false}` — the endpoint returns `503 PAYMENT_GATEWAY_NOT_CONFIGURED`, never a fabricated `paymentUrl`. No `paymentSuccess: true`-style field is accepted anywhere. The provider interface is the seam a future Payments checkpoint wires a real gateway into, per the approved architecture (Razorpay → order → payment → webhook → server-side verification → subscription activation).

## 12. Remaining Risks
- Cancellation's period-end grace-period rule (§2) is inferred from schema shape, not an explicit written requirement — needs product confirmation.
- No cron/renewal system exists; `ACTIVE` rows past `expiry_date` are only corrected lazily, on that specific user's own `/subscriptions/me` read. A user who never calls that endpoint keeps a stale `ACTIVE` status column indefinitely (entitlement itself is still computed correctly server-side regardless, per §8's bug fix — this risk is about the stored status column's staleness, not actual access).
- No premium-action server-side gating beyond the `isPremium` field itself (§4/§10.1) — a real risk if the product intends messaging/likes/filters to be enforced premium-only; currently only the frontend hides those, which is not security.
- `subscriptions` has no `UNIQUE` constraint preventing a user from ever accumulating multiple rows over time (by design, since this checkpoint doesn't create activation rows) — once Payments creates real rows, revisit whether multiple simultaneous non-terminal rows per user should be constrained at the DB level.

## 13. Recommendation for Checkpoint 4H
**Admin module (member/profile/verification/subscription management read surfaces)** before Payments — it lets the already-built admin-facing pieces (verification queue, subscription visibility) get a proper, minimally-scoped admin API layer, and surfaces exactly which admin capabilities are genuinely needed before wiring a real payment gateway raises the stakes further. Payments should follow once Admin's boundaries are settled, using the `PaymentGatewayProvider` seam built here.
