# CHECKPOINT 4J — Super Admin

## Pre-coding audit
Reviewed `docs/API-REQUIREMENTS.md` SUP.001–005, `docs/CHECKPOINT-4H-ADMIN.md`'s RBAC finding, `docs/CHECKPOINT-4I-PAYMENTS.md`. Audited every super-admin frontend page (`ai-config`, `audit-logs`, `backups`, `dashboard`, `feature-flags`, `islamic-config`, `monitoring`, `payments`, `security`, `settings`, `white-label`) plus `src/api/settings.api.ts`/`src/domain/settings/types.ts` and `src/stores/admin.store.ts`. **Finding: almost the entire Super Admin frontend is static/decorative** — `security/page.tsx` and `settings/page.tsx` have zero interactivity (no `useState`, no working buttons); `dashboard`/`white-label`/`ai-config`/`islamic-config`/`backups`/`monitoring` map to no SUP.* endpoint at all; `settingsApi`/`BusinessSettingsDTO` are defined but never imported/used anywhere. `admin/subscriptions/page.tsx`'s "Edit Pricing & Features" button has no `onClick` handler — confirmed non-functional, so subscription-plan management was **not** built (not in SUP.001–005, and not genuinely required by a working UI).

## 1. Exact Super Admin APIs
| Method | Path | Purpose |
|---|---|---|
| GET | `/super-admin/stats` | SUP.001 |
| GET, POST | `/super-admin/admins` | SUP.002 |
| GET, PATCH, DELETE | `/super-admin/admins/{id}` | SUP.002 |
| GET | `/super-admin/permissions` | SUP.003 — **read-only**, see §2 |
| GET, PATCH | `/super-admin/feature-flags` | SUP.004 |
| GET, PATCH | `/super-admin/settings/business` | SUP.005 |

**Deferred, not implemented, with reasons**: subscription-plan management (no SUP.* endpoint, non-functional UI button), CMS/FAQ/master-data (MD.*, separate section, P3), white-label/AI-config/Islamic-config/backups/monitoring (no SUP.* mapping at all).

## 2. Role/Authorization Matrix
Unchanged from 4H's finding, reconfirmed: **RBAC-only** (`user_roles.scope` — MEMBER/ADMIN/SUPER_ADMIN). Every route in this module requires `requireScope('SUPER_ADMIN')` — never `ADMIN`. `admin_users.admin_role` (11 values) remains descriptive metadata, never read by any authorization check. **SUP.003 is deliberately read-only** — implementing PATCH would mean building the exact granular per-role permission system this checkpoint's own instructions forbid; it returns the fixed, code-derived scope matrix instead. Test-verified: MEMBER denied everywhere; ADMIN denied everywhere including a direct self-escalation attempt (`{"adminRole":"SUPER_ADMIN"}` on their own user id → 403, scope unchanged); SUPER_ADMIN allowed everywhere documented.

## 3. Admin Lifecycle
`is_active` (not deletion) is the lifecycle state, per instruction #6. **DELETE** is interpreted as full revocation — `admin_users.is_active=false` **and** `user_roles.scope` downgraded to `MEMBER` — not a hard row delete (audit history preserved). **Real gap found and fixed**: `requireAuth` previously had no way to know about `admin_users.is_active` at all — a deactivated admin's still-valid JWT would keep working. Fixed by extending the same per-request check pattern from 4H (account_status): if a caller's scopes include ADMIN/SUPER_ADMIN, their `admin_users.is_active` is checked; if explicitly `false`, those scopes are stripped for that request (never a full deny — they may still be a legitimate member). Test-verified: before deactivation, an admin reaches `/admin/members` (200); immediately after, the same still-valid JWT gets 403 there, while `/profile/me` still works normally.

## 4. Self-Escalation Protection
- `adminRole` is always a closed, zod-validated 11-value enum — never an arbitrary string.
- `user_roles.scope` is **never** read from the request; `scopeForAdminRole()` is the sole place it's derived, from the validated `adminRole` alone.
- **Last-active-SUPER_ADMIN protection**: a SUPER_ADMIN cannot deactivate or demote-away-from-SUPER_ADMIN their own account if doing so would leave zero effective SUPER_ADMINs. **Real bug found and fixed during testing**: the first implementation counted only `admin_users`-tracked SUPER_ADMINs, undercounting a scope-only-provisioned SUPER_ADMIN (the same bootstrap pattern this codebase's own tests, and any real initial-admin provisioning, would use) — fixed to count effective `user_roles.scope='SUPER_ADMIN'` holders, excluding only those explicitly marked `is_active=false`. Test-verified both directions: blocked when truly the last one; allowed when another active SUPER_ADMIN exists.
- Spoofed `scope`/`role`/`isSuperAdmin` fields anywhere in a request body have zero effect — no code path reads them.

## 5. Database Changes (1 migration, additive)
`20260814000100_super_admin_platform_config.sql`:
- `feature_flags` (SUP.004) and `business_settings` (SUP.005, single-row via `id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id=1)`) — genuine schema gaps, but **both explicitly within the SUP.001–005 inventory**, unlike CMS/master-data/security-policy which are not and remain deferred. Both SUPER_ADMIN-only for read AND write (matching the docs' own "Authorization: SUPER_ADMIN" on both GET and PATCH).
- `audit_logs.action` widened additively with `UPDATE_FEATURE_FLAG`/`UPDATE_PLATFORM_SETTINGS` (same pattern as 4F's resubmit-action addition); `CREATE_ADMIN`/`UPDATE_ADMIN`/`DELETE_ADMIN` already existed since 3B and are reused as-is.
- No changes to `subscription_plans`/`transactions`/existing verification or messaging schema.

## 6. RLS/Security Results
`admin_users`/`feature_flags`/`business_settings` all use the caller's own SUPER_ADMIN-scoped client directly (RLS: `"... manages ..."` FOR ALL policies) — **no service-role used for any of these**, per instruction #13's "prefer RLS-scoped operations" directive. The **single** service-role use in this entire module is `updateUserRoleScope()` (writing `user_roles.scope`), because `user_roles` has no UPDATE policy for any role at all (a deliberate 3B decision — role assignment must never be client-controlled, even a SUPER_ADMIN's own client can't bypass it) — documented exactly why, mirroring `auth.service.ts`'s existing INSERT-time use of the same pattern. Test-verified: a member cannot read/write `feature_flags`/`business_settings` directly via PostgREST.

## 7. IDOR Results
`GET/PATCH/DELETE /super-admin/admins/{id}` with an unknown UUID all return 404, not a leak or 500. No endpoint accepts a client-supplied `adminId`/`createdBy`/`performedBy` for anything — every audit log's `admin_id` is the real, JWT-derived caller, test-verified across create/update/deactivate/feature-flag/settings actions.

## 8. Concurrency Results
Two SUPER_ADMINs updating the same admin account's title simultaneously: both legitimately succeed (single-column overwrite, last-write-wins is a well-formed outcome, same reasoning as 4H's account-status concurrency — no optimistic-lock needed since there's no multi-field contradiction possible). Test-verified: final title is definitely one of the two attempted values, never corrupted/partial.

## 9. Automated Test Results
**211/211 pass** (190 existing + 21 new). Run twice consecutively against the same persistent local DB to confirm no leftover-state flakiness (a real issue was found and fixed during this work — see below). Covers the full required matrix: RBAC (MEMBER/ADMIN/SUPER_ADMIN), spoofed-role rejection, both self-escalation directions (blocked-when-last, allowed-when-not-last), admin lifecycle (deactivation effectiveness), IDOR, audit logging, financial boundary (a SUPER_ADMIN still cannot mark a transaction SUCCESS or bypass Payments' verification via direct PostgREST), and concurrency.

**Two real bugs found and fixed while testing, not test-logic errors**: (1) the last-super-admin count undercounting scope-only SUPER_ADMINs (§4); (2) confirmed that failed test runs during this checkpoint's own debugging left orphaned SUPER_ADMIN rows in the persistent local DB (test bodies that throw skip their own cleanup) — resolved with a `db reset`, not a workaround; the underlying test logic itself was correct once run against a clean DB, verified via two consecutive clean runs.

## 10. Swagger Results
59 total documented paths (up from 53 at end of 4I); all 6 new Super Admin paths present under the `Super Admin` tag; `/super-admin/auth/login` (4A) unaffected; verified live at `/api/docs` (200).

## 11. Frontend Compatibility Findings
1. Almost the entire Super Admin frontend (`dashboard`, `white-label`, `ai-config`, `islamic-config`, `backups`, `monitoring`) has no corresponding SUP.* endpoint and is purely illustrative — a much larger integration gap than any prior checkpoint's frontend audit found.
2. `security/page.tsx` and `settings/page.tsx` (the pages whose NAMES suggest SUP.003/005) are 100% static — no state, no working buttons — while the REAL SUP.005 content (`businessName`/`supportEmail`/etc.) lives in an orphaned, never-imported `settings.api.ts`. Frontend integration will need to build real UI for SUP.004/005, not just wire up what exists.
3. `feature-flags/page.tsx` has local mock `useState` matching SUP.004's shape reasonably well (key/name/category vs. `flag`/`description`) — closest of any page to being integration-ready.
4. `admin.store.ts`'s `securityPolicy`/`systemSettings`/`workflowRules` have no SUP.* or any other documented endpoint backing them — confirmed still-unimplemented, consistent with 4H's finding.

## 12. CMS/Master-Data Dependencies
`MD.001` (countries, public) and `MD.002` (generic master data) remain undocumented-here P3 items with their own section in `docs/API-REQUIREMENTS.md`, entirely separate from SUP.001–005 — audited for scope-boundary purposes only, not implemented. `cms_faqs`/`master_data_countries` tables already exist (3B) and are unused by any endpoint built so far.

## 13. Payment Dependencies
No new Payments work this checkpoint. Explicitly re-verified (not assumed): a SUPER_ADMIN still cannot mark a transaction `SUCCESS`, modify its ownership, or otherwise bypass the Payments module's signature-verified activation path — `transactions` RLS is unchanged (SELECT-only for ADMIN/SUPER_ADMIN, no UPDATE policy for any role).

## 14. Remaining Risks
- Real Razorpay sandbox verification is still pending (carried forward from 4I, unchanged this checkpoint — no credentials sought or invented).
- SUB.003/PAY.001 contract duplication (carried forward from 4I) — not touched this checkpoint, per your explicit instruction to resolve it at the contract-freeze/frontend-integration phase.
- Currency ambiguity (carried forward from 4I) — not touched.
- The Super Admin frontend is far more mock/illustrative than any other domain audited so far — real frontend integration here will require substantially more net-new UI work than a typical "wire up the existing form" pass.
- `countEffectiveSuperAdmins()`'s cross-table reconciliation (user_roles + admin_users) adds a small amount of complexity beyond a single COUNT query — justified and documented, but worth knowing before extending this logic further.

## 15. Recommendation for BACKEND CONTRACT FREEZE
This closes the final major backend domain checkpoint. Recommend the Backend Contract Freeze + Frontend Integration Audit review, in order: (1) the SUB.003/PAY.001 duplication decision, (2) the currency decision, (3) a full endpoint-by-endpoint response-shape diff against every frontend mock/DTO across all 10 domains (4A–4J), before any real frontend wiring begins.

STOPPING per your instruction. Not proceeding to frontend integration or any further backend domain without your explicit approval.
