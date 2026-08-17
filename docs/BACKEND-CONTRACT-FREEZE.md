# Backend Contract Freeze

**Baseline**: all of Checkpoints 4A–4J. 211/211 backend tests passing (re-confirmed at the start of this phase). 59 Swagger-documented paths (63 method+path combinations — some paths carry multiple methods). This document is the source of truth for **implemented backend behavior** — it describes what the code actually does, not what any frontend mock assumes. No backend behavior was changed to produce this document.

**⚠️ POST-FREEZE CORRECTIONS (Stage 5B)** — the original frozen contract above was NOT left unchanged. Two deliberate, approved corrections were made after this freeze was written, discovered during frontend Profile integration (Stage 5) and investigated/approved in Stages 5A/5B:
1. **`GET /profile/me` / `POST /profile/photos/upload`**: `photos` widened from `string[]` (bare signed URLs) to `PhotoResponse[]` (`{id,url,thumbnailUrl,isPrimary}`) — the original shape made photo delete/set-primary impossible for any API caller to reference. Additive response-shape change only; no request shape, schema, or business rule changed.
2. **New Admin API**: `GET /admin/profiles/pending`, `POST /admin/profiles/:userId/review` — a real profile-approval (publication/discovery moderation) workflow, reusing pre-existing schema (`user_profiles.approval_status`/`is_profile_approved`/etc.) and a pre-existing RLS policy ("Admins approve profiles") that had no endpoint using them until now.

See `docs/STAGE-5A-PROFILE-CONTRACT-GAP.md` (investigation) and `docs/STAGE-5B-PROFILE-APPROVAL.md` (implementation) for full detail. Baseline is now **228/228 backend tests passing** (211 original + 17 new, run twice consecutively clean).

Global conventions that apply to every endpoint below unless noted otherwise:
- **Base path**: `/api/v1`
- **Response envelope**: `{ success: boolean, message: string, data?: T }` on success; `{ success: false, message: string, code: string, details?: unknown }` on error. No endpoint returns a bare array or bare object — everything is wrapped.
- **Auth header**: `Authorization: Bearer <supabase-issued JWT>` for every non-public endpoint.
- **Authorization**: derived server-side from `user_roles.scope` (MEMBER/ADMIN/SUPER_ADMIN) looked up via the caller's own JWT — never from any request field. `requireAuth` also denies (401) a non-`ACTIVE` `users.account_status`, and strips ADMIN/SUPER_ADMIN scopes (not a full deny) if `admin_users.is_active = false`.
- **IDs**: every entity id is a Postgres UUID (`gen_random_uuid()`). No numeric or custom-format ids exist anywhere in the schema.
- **Validation errors**: 400, `code: "VALIDATION_ERROR"`, zod-driven.
- **Errors**: see §Error Contract at the end of this document.

---

## AUTH — `/auth`, `/admin/auth`, `/super-admin/auth`

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/auth/register` | None | Body: `{email, password, firstName, lastName}`. Creates Supabase Auth user + `user_roles(scope='MEMBER')`. Response: `AuthTokenResponse` (`token, refreshToken, expiresAt, user:{id,email,name,roles,isVerified}`). Rate-limited (30/15min in non-test). |
| POST | `/auth/login` | None | Body: `{email, password}`. Same response shape. Generic error on bad credentials (no field-specific leak). |
| POST | `/auth/logout` | Bearer | Revokes the specific session via Supabase Admin API. |
| POST | `/auth/refresh` | None (body-based) | Body: `{refreshToken}`. Returns a new `AuthTokenResponse`. |
| GET | `/auth/session` | Bearer | Returns the current `AuthUserPayload`. |
| POST | `/auth/password-reset/request` | None | Body: `{email}`. Always 200 regardless of whether the email exists (no enumeration). |
| POST | `/auth/password-reset/confirm` | None | Body: `{token, newPassword}` (or equivalent recovery-token flow). |
| POST | `/admin/auth/login` | None | Same as member login; only succeeds if the resulting user has ADMIN/SUPER_ADMIN scope — otherwise same generic failure. Rate-limited. |
| POST | `/super-admin/auth/login` | None | Same, SUPER_ADMIN only. Rate-limited. |

**Sensitive-data rules**: password never logged/returned; refresh tokens are opaque; no service-role key ever appears in any response.
**DB entities**: `auth.users` (Supabase-managed), `public.users` (mirrored via trigger), `public.user_roles`.

---

## PROFILE — `/profile`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/profile/me` | Bearer | Own full profile. `isVerified` = `verification_documents.status='APPROVED'` (NOT email confirmation). `isPremium` = server-computed entitlement (Subscriptions domain). `photos` is `PhotoResponse[]` (Stage 5B correction — was `string[]`). |
| GET | `/profile/:id` | Bearer | Public profile of another user — RLS (`is_profile_visible_to`) decides existence; hidden/nonexistent both 404, no leak. Excludes `email`. Requires `is_profile_approved=TRUE` on the target — see Admin's new profile-approval endpoints below. |
| PATCH | `/profile/:section` | Bearer | `section` ∈ `basic, islamic, personal, professional, family, lifestyle, about, privacy`. Body: only the fields belonging to that section (camelCase, mapped to snake_case columns). Returns `{completionScore}`. Creating a profile (first `basic` PATCH) now explicitly sets `approval_status='PENDING'` (Stage 5B — the column has no DB default). Approval fields are never in any section's allowlist — a member cannot set them via this endpoint. |
| POST | `/profile/photos/upload` | Bearer | `multipart/form-data`, field `file`. JPEG/PNG/WebP only, ≤5MB. Uploads to private `profile-photos` bucket; returns the full `PhotoResponse` (`{id,url,thumbnailUrl,isPrimary}`, Stage 5B correction — previously only `{url,thumbnailUrl}`), with a **1-hour signed URL** (never a permanent public URL). |
| DELETE | `/profile/photos/:photoId` | Bearer | Ownership enforced (404 if not yours, not 403 — no existence leak). |
| POST | `/profile/photos/:photoId/primary` | Bearer | Sets primary flag; ownership enforced. |

**Sensitive-data rules**: raw storage keys never returned, only signed URLs; `email_verified_at` (contact) is never surfaced as `isVerified`.
**DB entities**: `user_profiles`, `profile_photos`, `users`, `verification_documents` (status column only, cross-user), `subscriptions`/`subscription_plans` (entitlement only).
**Pagination**: none (single-row responses).

---

## MATCHING — `/matches`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/matches/feed` | Bearer | Query: `minAge, maxAge, sect, practice, location, sortBy(best|newest), verifiedOnly, cursor, limit`. Response: `{data: MatchProfileResponse[], nextCursor, total}`. Cursor is a plain offset string (documented as the existing convention for this endpoint, not a message-style base64 cursor). |
| GET | `/matches/recommendations` | Bearer | Query: `limit`. Bare array in `data` (no `nextCursor`/`total` — not paginated, ranked top-N only). |
| GET | `/matches/:id` | Bearer | Single `MatchProfileResponse`. 404 if not visible (RLS-decided), no leak. |

`MatchProfileResponse` fields: `id,name,age,height,location:{city,country},profession,education,sect,religiousPractice,isPremium,isVerified,isOnline(always false — no presence tracking),lastActive(always null),compatibilityScore,photos,mutualInterests(always []),about`.
`compatibilityScore` is an explicitly-documented placeholder heuristic (sect/practice/age proximity), **not AI/ML** — do not present it to the frontend as such.
**DB entities**: `user_profiles`, `users`, `profile_photos`, `interests` (exclusion), `verification_documents`, `subscriptions`.

---

## INTERESTS / RELATIONSHIPS — `/interests`, `/relationships`

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/interests/send` | Bearer | Body: `{toUserId}`. `fromUserId` always the JWT's own id — never accepted from the body. 409 on duplicate (race-safe via `23505`→clean conflict). |
| POST | `/interests/:id/accept` | Bearer | Only the recipient can accept. Triggers `NEW_MATCH` notifications to both parties. |
| DELETE | `/interests/:id/reject` | Bearer | Recipient only. |
| DELETE | `/interests/:id/withdraw` | Bearer | **Not in `docs/API-REQUIREMENTS.md`** — added because the frontend (`useMatchActions.ts`) already calls a withdraw flow; classified as an API-inventory addition in Checkpoint 4C, not silently invented. |
| POST | `/interests/:id/shortlist` | Bearer | Toggles shortlist flag; purely the caller's own private curation. |
| GET | `/relationships/:userId` | Bearer | Returns the caller's relationship status with `userId` (`NONE/PENDING_SENT/PENDING_RECEIVED/ACCEPTED/...`) — never trusts a client-supplied status. |

**DB entities**: `interests` (single table; the separate `matches` table is unused/empty — no algorithm populates it, documented explicitly in 4C to avoid re-litigation).

---

## MESSAGING — `/messages`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/messages/conversations` | Bearer | limit/offset pagination. Returns each conversation with the partner's name/photo (via `is_conversation_participant()` RLS fix). |
| POST | `/messages/conversations/get-or-create` | Bearer | Body: `{partnerUserId}`. Eligibility = `interests.status='ACCEPTED'` in either direction (re-checked on every send, not just creation). `pair_key` UNIQUE makes this idempotent under concurrency (8 concurrent calls → 1 row, test-verified). |
| DELETE | `/messages/conversations/:id` | Bearer | Archives (soft), not a hard delete. |
| GET | `/messages/:conversationId` | Bearer | **Cursor pagination** — base64url-encoded `created_at|id`, not offset. Query: `cursor, limit`. |
| POST | `/messages/:conversationId` | Bearer | Body: `{content}` (text) or a voice-message reference. Server-side content moderation (contact-info/link/payment-request rules) — same rules the frontend's `chatModerationService.ts` had, now also enforced backend-side (closes a bypass where calling the API directly skipped browser-only checks). |
| PATCH | `/messages/:id/read` | Bearer | Marks a single message read. |
| POST | `/messages/:conversationId/voice-upload-url` | Bearer | Returns a signed **upload** URL for the private `voice-messages` bucket. |
| GET | `/messages/:id/voice-url` | Bearer | Returns a **3600s signed playback URL** for a specific voice message (participant-only). |
| POST | `/messages/:userId/block` | Bearer | Blocks a user; existing conversation is not deleted, future messaging is denied. |

**Realtime**: **REST + polling only** (Phase 1, per approved architecture) — Supabase Realtime is explicitly NOT implemented. Frontend integration must poll `/messages/conversations` and `/messages/:conversationId` at an interval it chooses; no backend-recommended interval is documented — **DECISION_REQUIRED** if the frontend needs one specified.
**DB entities**: `conversations`, `conversation_participants`, `messages`, `interests` (eligibility).

---

## NOTIFICATIONS — `/notifications`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/notifications` | Bearer | Query: `limit, offset, unreadOnly`. Limit/offset pagination (not cursor). |
| GET | `/notifications/unread-count` | Bearer | Bare count in `data`. |
| POST | `/notifications/mark-all-read` | Bearer | Returns count marked. |
| PATCH | `/notifications/:id/read` | Bearer | Ownership enforced (404, not 403). |

**No create endpoint exists anywhere, by design** — notifications are backend-emitted only, from real committed business events (Interests, Messaging, Verification, Payments). Types implemented: `INTEREST_RECEIVED, INTEREST_ACCEPTED, INTEREST_DECLINED, NEW_MATCH, MESSAGE_RECEIVED, VERIFICATION_APPROVED, VERIFICATION_REJECTED, VERIFICATION_RESUBMISSION_REQUIRED, PAYMENT_SUCCESS`. Message **content** is deliberately excluded from message notifications.
**DB entities**: `notifications`.

---

## VERIFICATION — `/verification`, `/admin/verification`

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/verification/submit` | Bearer | `multipart/form-data`: `documentTypeCode(PASSPORT|NATIONAL_ID|DRIVING_LICENSE), documentNumber, frontImage, backImage(optional), selfieImage`. One case per user (`UNIQUE(user_id)`); resubmission only from `REJECTED`/`RESUBMIT`. |
| GET | `/verification/status` | Bearer | Never returns `documentNumber` or raw image URLs — only `status, level, documents[], rejectionReason(safe/mapped), adminNote`. |
| GET | `/admin/verification/pending` | Bearer, ADMIN/SUPER_ADMIN | Query: `documentType, page, pageSize` — **page/pageSize pagination**, the one documented exception to cursor/offset elsewhere. Returns 5-minute signed image URLs. |
| POST | `/admin/verification/:id/review` | Bearer, ADMIN/SUPER_ADMIN | Body: `{action(APPROVE|REJECT|REQUEST_RESUBMIT), reasonCode, adminNote}`. Optimistic-concurrency guarded (409 if already reviewed). |

**State machine**: `(none)→PENDING→APPROVED` or `→REJECTED/RESUBMIT→(resubmit)→PENDING`. Liveness is **never faked** — `liveness_verified` stays `false` (no real provider configured); `SELFIE_SUBMITTED` ≠ `LIVENESS_VERIFIED`.
**Storage**: private `verification-documents` bucket, never public.
**DB entities**: `verification_documents`, `audit_logs` (service-role insert only).

---

## SUBSCRIPTIONS — `/subscriptions`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/subscriptions/plans` | None | Public. Sourced from `subscription_plans`. |
| GET | `/subscriptions/me` | Bearer | Own latest subscription, or `null`. Lazy-expires a stale `ACTIVE` row past `expiry_date` on read. |
| POST | `/subscriptions/upgrade` | Bearer | **Always returns 503 `PAYMENT_GATEWAY_NOT_CONFIGURED`** regardless of Razorpay configuration — see §Subscription/Payment Decision below. Do not wire the frontend to this for real payment. |
| POST | `/subscriptions/cancel` | Bearer | Cancellation-at-period-end (confirmed business rule): `status→CANCELLED` + `auto_renew→false` immediately; entitlement continues until `expiry_date`. |

**Entitlement rule** (`isEntitled()`): `ACTIVE` (not past `expiry_date`) → entitled; `CANCELLED` with a future `expiry_date` → entitled (grace period); everything else → not entitled. Never trusts a client `isPremium`/`plan`/`subscriptionTier` value.
**DB entities**: `subscription_plans`, `subscriptions` (partial unique index: one `ACTIVE` row per user).

---

## PAYMENTS — `/payments` ★ canonical checkout entry point (see §15 of the requested report)

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/payments/intent` | Bearer | Body: `{planId, billingCycle(MONTHLY|QUARTERLY|YEARLY), currency(accepted, ignored)}`. Amount ALWAYS server-derived from `subscription_plans`. Creates a `PENDING` transaction, then a Razorpay order. Returns `{clientSecret(=orderId), orderId, amount, currency, keyId}`. 503 if Razorpay isn't configured (current environment state); 404 unknown/FREE plan; 409 if already entitled. |
| POST | `/payments/confirm` | Bearer | Body: `{orderId, paymentId, signature}` — `signature` is a **necessary extension beyond the literal docs** (HMAC verification, non-negotiable). 401 on bad signature; 404 if the order isn't the caller's; 409 if already processed/not pending (idempotent success if already `SUCCESS`). |
| POST | `/payments/webhook/razorpay` | **Signature header**, not JWT | Authenticated via `X-Razorpay-Signature` HMAC over the raw body — fails closed (401) if unconfigured or invalid. Handles `payment.captured`/`payment.failed`; unknown orders/events acknowledged (200), never 500. |

**Activation**: single atomic, row-locked, `SECURITY DEFINER` Postgres function (`activate_subscription_from_payment`) — idempotent, `service_role`-only `EXECUTE`. Never client-reachable.
**Currency**: fixed to **USD** server-side (see §16/currency decision below — DECISION_REQUIRED, not silently resolved).
**DB entities**: `transactions` (no member SELECT/UPDATE/INSERT policy at all — even the owner can't read their own row directly; every access here is service-role with explicit ownership checks in code), `subscriptions`.

---

## ADMIN — `/admin`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/admin/members` | ADMIN/SUPER_ADMIN | Query: `gender(male|female), status(ACTIVE|SUSPENDED|DELETED|BANNED), tier, searchQuery, page, pageSize`. Sourced from `admin_member_directory` VIEW (`security_invoker=true`). |
| GET | `/admin/members/:id` | ADMIN/SUPER_ADMIN | Single item, same shape. |
| PATCH | `/admin/members/:id/status` | ADMIN/SUPER_ADMIN | Body: `{status(ACTIVE|SUSPENDED|DELETED|BANNED), reason}`. **Real DB values only** — NOT the frontend mock's `PENDING_APPROVAL/BLOCKED/REPORTED/ARCHIVED`. Service-role write (no admin UPDATE policy on `users`); audited. |
| GET | `/admin/verification/pending`, POST `/admin/verification/:id/review` | ADMIN/SUPER_ADMIN | Reused unchanged from the Verification module — not duplicated here. |
| GET | `/admin/payments/transactions` | ADMIN/SUPER_ADMIN | Query: `status, page, pageSize`. Read-only — no refund endpoint exists (ADM.007 deferred). |
| GET | `/admin/audit-logs` | ADMIN/SUPER_ADMIN | Query: `action, page, pageSize`. Read-only. |
| GET | `/admin/profiles/pending` | ADMIN/SUPER_ADMIN | **Stage 5B — new.** Query: `page, pageSize`. Lists `user_profiles` where `approval_status='PENDING'`. |
| POST | `/admin/profiles/:userId/review` | ADMIN/SUPER_ADMIN | **Stage 5B — new.** Body: `{action(APPROVE\|REJECT), reasonCode, adminNote}` — `reasonCode` required for REJECT, one of `INCOMPLETE_INFORMATION\|INAPPROPRIATE_CONTENT\|PHOTO_QUALITY_ISSUE\|SUSPECTED_FAKE_PROFILE\|POLICY_VIOLATION\|OTHER`. Sets `user_profiles.approval_status`+`is_profile_approved` (admin's own client — reuses the pre-existing "Admins approve profiles" RLS policy, no service-role, no RLS change). Optimistic-concurrency guarded (409 if already reviewed). Audited (`APPROVE_PROFILE`/`REJECT_PROFILE` — both values already existed in `audit_logs.action`'s CHECK constraint). **DISTINCT from identity verification** (`/admin/verification/*`) — see `docs/STAGE-5B-PROFILE-APPROVAL.md`. |

`AdminMemberItem` fields: `id,name,gender,age,location,tier(plan name or 'FREE'),verificationLevel(real status string, NOT a fabricated "Level N"),status,createdAt,email,phone,occupation,education,isVerified`.
`AdminProfileApprovalItem` fields: `userId,userName,gender,completionScore,approvalStatus,createdAt`.
**DB entities**: `admin_member_directory` (view), `users`, `transactions`, `audit_logs`, `user_profiles` (approval fields).

---

## SUPER ADMIN — `/super-admin`

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/super-admin/stats` | SUPER_ADMIN | `{totalUsers,totalAdmins,activeSubscriptions,monthlyRevenue,totalVerified,blockedUsers}`. `blockedUsers` = real `SUSPENDED`+`BANNED` count (docs/frontend "blocked" terminology mismatch, same class of finding as Admin). |
| GET, POST | `/super-admin/admins` | SUPER_ADMIN | POST promotes an **existing registered member** (no invite-email system exists) — body `{userId, adminRole(11-value enum), adminTitle}`. `scope` always derived server-side from `adminRole`, never trusted from the request. |
| GET, PATCH, DELETE | `/super-admin/admins/:id` | SUPER_ADMIN | PATCH: role/title/active-status changes, with last-active-SUPER_ADMIN protection. DELETE = deactivate + scope→MEMBER (not a hard delete). |
| GET | `/super-admin/permissions` | SUPER_ADMIN | **Read-only** — fixed RBAC scope matrix. No PATCH exists (deliberately — see rationale in Checkpoint 4J). |
| GET, PATCH | `/super-admin/feature-flags` | SUPER_ADMIN | PATCH upserts by `flag` key: `{flag, isEnabled, description}`. |
| GET, PATCH | `/super-admin/settings/business` | SUPER_ADMIN | Single-row settings: `{businessName,supportEmail,supportPhone,officeAddress,primaryColor,secondaryColor,seoTitle,seoDescription,socialLinks}`. |

**DB entities**: `admin_users`, `user_roles` (service-role write, the only one in this module), `feature_flags`, `business_settings`, `audit_logs`.

---

## Error Contract (applies to every endpoint)

| Status | Meaning | `code` examples |
|---|---|---|
| 400 | Validation failure | `VALIDATION_ERROR` |
| 401 | Missing/invalid/expired JWT, or a signature check failed (Payments) | `AUTHENTICATION_ERROR` |
| 403 | Authenticated but insufficient scope | `AUTHORIZATION_ERROR` |
| 404 | Not found OR not visible/not owned (deliberately indistinguishable — no existence leak anywhere in the codebase) | `NOT_FOUND` |
| 409 | Conflict — duplicate, race lost, wrong state for the requested transition | `CONFLICT` |
| 429 | Rate limited (auth endpoints only) | `RATE_LIMITED` |
| 500 | Unexpected server error | varies |
| 503 | A dependency is genuinely not configured (Payments gateway only) | `PAYMENT_GATEWAY_NOT_CONFIGURED` |

No endpoint anywhere returns 422 — zod validation failures are always 400. This is a real, actionable finding for frontend integration if the frontend's error-handling code expects 422 anywhere.

---

## Environment Variables (backend)

| Variable | Required | Notes |
|---|---|---|
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Yes (boot fails without them) | Service-role key NEVER leaves the backend process — not logged, not returned in any response. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | No (optional — `NotConfiguredPaymentGateway` is the honest fallback) | Secret/webhook-secret never leave the backend; only `keyId` is ever echoed to a response, deliberately (Razorpay's own public key concept). |
| `CORS_ORIGINS`, `PORT`, `API_VERSION`, `NODE_ENV`, `LOG_LEVEL` | No (defaults exist) | |

No frontend-facing env var (`NEXT_PUBLIC_*`) is defined or consumed by the backend — that reconciliation belongs to the frontend audit (see `docs/FRONTEND-API-INTEGRATION-MAP.md`).

---

## API Inventory Reconciliation

Requirement ↔ Backend ↔ Swagger ↔ Frontend, across all 10 domains. Frontend column reflects actual wiring found (see `docs/FRONTEND-API-INTEGRATION-MAP.md` for detail) — "dead" means a matching `*.api.ts` file exists but no page calls it.

| Domain | Requirement | Backend | Swagger | Frontend | Status |
|---|---|---|---|---|---|
| Auth (all 9) | AUTH.001–009 | Implemented | ✓ | Wired (mock service, not Supabase) | FRONTEND_MISMATCH |
| Profile (6) | PROFILE.* | Implemented | ✓ | Wired (mock, no real upload) | FRONTEND_MISMATCH |
| Matching (3) | MATCH.* | Implemented | ✓ | Wired, closest-aligned shape | FRONTEND_MISMATCH (envelope only) |
| Interests: send/accept/reject/shortlist | INTEREST.* | Implemented | ✓ | 3 competing mock implementations | DECISION_REQUIRED |
| Interests: withdraw | **Not in requirements** | Implemented (4C addition) | ✓ | Wired (`useMatchActions.ts`) | DOCUMENTATION_MISMATCH (backend ahead of docs, by design) |
| Messaging (9) | MESSAGE.001–007 + 2 voice additions | Implemented | ✓ | Wired, no pagination on messages | FRONTEND_MISMATCH |
| Notifications (4) | NOTIF.001–004 | Implemented | ✓ | Wired, no pagination | FRONTEND_MISMATCH |
| Verification: submit/status | VERIF.001/002 | Implemented | ✓ | Wired (faked liveness, hardcoded user id) | **CRITICAL — BACKEND_MISMATCH** |
| Verification: admin review | ADM.004/005 | Implemented | ✓ | Wired (dead `verification.api.ts` + live store, hardcoded reviewer) | BACKEND_MISMATCH |
| Subscriptions: plans/me/cancel | SUB.001/002/004 | Implemented | ✓ | Not wired at all | MISSING |
| Subscriptions: upgrade | SUB.003 | Implemented (deliberately always 503) | ✓ | Not wired | DECISION_REQUIRED (see integration map) |
| Payments: intent/confirm/webhook | PAY.001/002 + inventory addition (webhook) | Implemented | ✓ | Not wired | MISSING + DECISION_REQUIRED (canonical checkout) |
| Admin: members/status | ADM.001–003 | Implemented | ✓ | Dead `member.api.ts`, live local mock | BACKEND_MISMATCH |
| Admin: transactions | ADM.006 | Implemented (read-only) | ✓ | Dead `payment.api.ts`, live local mock | BACKEND_MISMATCH |
| Admin: refund | ADM.007 | **Deferred** (no gateway to refund from) | — | Decorative button, no-op | DEFERRED |
| Admin: audit logs | ADM.010 | Implemented | ✓ | Live store, no filters sent | BACKEND_MISMATCH |
| Admin: CMS | ADM.008/009 | **Deferred** (out of audited scope) | — | Not audited (separate CMS domain) | DEFERRED |
| Super Admin: stats/admins/permissions/flags/settings | SUP.001–005 | Implemented | ✓ | No frontend page (stats/admins/permissions), partial mock (flags/settings) | MISSING |
| Master Data: countries/generic | MD.001/002 | **Deferred** | — | `masterData.store.ts` mock exists | DEFERRED |

**No MISSING backend endpoint was found for anything the frontend actually, functionally requires** — every "MISSING" row above is missing on the **frontend** side (no wiring), not a backend gap. This is a materially different, better starting position than a typical integration project.
