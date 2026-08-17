# CHECKPOINT 4H — Admin

## Pre-coding audit
Reviewed `docs/API-REQUIREMENTS.md` ADM.001–010/SUP.001–005, the real DB schema (`users.account_status` CHECK, `admin_users.admin_role` CHECK, `user_roles.scope` CHECK, `audit_logs.action` CHECK), and the frontend: `src/app/admin/members/page.tsx`, `src/api/member.api.ts`, `src/domain/member/types.ts`, `src/api/payment.api.ts`, `src/api/settings.api.ts`, `src/api/cms.api.ts`, `src/stores/admin.store.ts`, `src/app/admin/audit-logs/page.tsx`, `src/app/admin/reports/page.tsx`, `src/lib/permissions/permissionEngine.ts`. Did not rescan the rest of the frontend.

## 1. Exact Admin APIs
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/admin/members` | ADMIN/SUPER_ADMIN | ADM.001 |
| GET | `/admin/members/{id}` | ADMIN/SUPER_ADMIN | ADM.002 |
| PATCH | `/admin/members/{id}/status` | ADMIN/SUPER_ADMIN | ADM.003 |
| GET | `/admin/verification/pending`, `POST /admin/verification/{id}/review` | ADMIN/SUPER_ADMIN | ADM.004/005 — **reused unchanged from the Verification module**, not duplicated |
| GET | `/admin/payments/transactions` | ADMIN/SUPER_ADMIN | ADM.006, read-only |
| GET | `/admin/audit-logs` | ADMIN/SUPER_ADMIN | ADM.010, read-only |

**Deferred, not implemented, with reasons** (not silently skipped):
- **ADM.007 (Process Refund)** — no real payment gateway exists; explicitly instructed not to fake refund flows. Deferred to the Payments checkpoint. `POST /admin/payments/{id}/refund` returns 404 (test-verified) — no route exists.
- **ADM.008/009 (CMS FAQs)** — not in this checkpoint's audit focus list, and belongs to a separate CMS/content domain. Not implemented, not audited beyond noting its existence.
- **SUP.001–005 (Super Admin: stats, admin CRUD, permissions, feature flags, platform settings)** — audited for dependencies only (§12), not implemented, per instruction.

No endpoint invented beyond this inventory.

## 2. Role/Authorization Matrix
**Real finding (instruction #8's question, answered directly)**: the 11 admin roles (`admin_users.admin_role` CHECK: SUPER_ADMIN, PLATFORM_ADMIN, OPERATIONS_ADMIN, VERIFICATION_TEAM, TRUST_SAFETY_MODERATOR, CUSTOMER_SUPPORT, FINANCE_ADMIN, MARKETING_ADMIN, CMS_MANAGER, ANALYTICS_ADMIN, READ_ONLY_ADMIN) **are represented in the database as metadata**, but **not one RLS policy or `requireScope()` call anywhere in this codebase checks `admin_role`** — every single authorization decision, across all 8 checkpoints so far, checks only `user_roles.scope IN ('ADMIN','SUPER_ADMIN')` via `user_has_scope()`. `docs/API-REQUIREMENTS.md` confirms this: every ADM.* endpoint says `Authorization: ADMIN`, never a specific sub-role. **Conclusion: the approved architecture is RBAC-only (ADMIN/SUPER_ADMIN); the 11-value taxonomy is descriptive metadata (department/title), not an enforcement mechanism.** No granular per-role permission matrix was built — doing so would contradict the architecture actually in place, not complete it. `admin_users.admin_role`/`admin_title` remain available for a future admin-profile display, unused for authorization.

| Operation | MEMBER | ADMIN | SUPER_ADMIN |
|---|---|---|---|
| List/view members | ✗ | ✓ | ✓ |
| Change member status | ✗ | ✓ | ✓ |
| Review verification | ✗ | ✓ | ✓ |
| View transactions | ✗ | ✓ | ✓ |
| View audit logs | ✗ | ✓ | ✓ |
| Manage admin_users (CRUD admins) | ✗ | ✗ | ✓ |

The last row is enforced today purely at the RLS layer (`"Super admin manages admin users"`), not through any app route in this checkpoint — test-verified directly against Postgres (ADMIN denied, SUPER_ADMIN allowed).

## 3. Admin Workflows
- **Member management**: list (filterable by gender/status/tier/search, paginated) → detail → status change, all sourced from real data, never mock.
- **Verification review**: unchanged, still owned entirely by the Verification module (4F). Admin mounts `/admin/verification/*` before the generic `/admin` router so nothing shadows it — test-verified the route still resolves to the Verification handler.
- **Transactions/audit logs**: read-only reporting surfaces for admins; no write path exists for either from this module.

## 4. Sensitive-Data Boundaries
Purpose-specific projection, not `SELECT *` admin access:
- Member directory (`admin_member_directory` view) exposes only: name, gender, age, location, tier, verification status, account status, email, phone, occupation, education — never raw verification documents, message content, or transaction internals.
- Transactions expose only what ADM.006 documents — never modifiable by any admin route or, per RLS, by any direct PostgREST call either (test-verified).
- Audit logs are read-only to admins; no member has any path to them (no SELECT policy) and no one but `service_role` can INSERT (test-verified — a member's forged insert attempt is rejected).
- Verification documents, private messages, and notifications remain exactly as locked down in 4D/4E/4F — **not reopened**. No blanket admin SELECT was reintroduced anywhere.

## 5. Database Changes (1 migration, additive)
`20260813001000_admin_member_directory_view.sql` — real gap: ADM.001 needs filterable, paginated, accurately-counted data spread across `users`/`user_profiles`/`subscriptions`/`subscription_plans`/`verification_documents`. Added a read-only VIEW joining exactly the needed columns (latest subscription/verification row per user via `LATERAL`/unique constraint). **Critical correctness detail, caught before running anything**: created with `WITH (security_invoker = true)` — without it, a plain Postgres view defaults to evaluating the OWNER's (migration superuser's, BYPASSRLS) permissions, which would have silently disabled RLS for everyone querying it. With `security_invoker = true`, the view enforces the underlying tables' RLS for the actual querying role — test-verified directly: a plain member querying the view via their own client sees only their own row, same as the base `users` table; an admin sees everyone, same as `"Admins view all users"` already allowed.

No other schema changes — `users`, `subscriptions`, `transactions`, `audit_logs`, `admin_users` were used exactly as already validated.

**Also changed** (not a migration — application code): `requireAuth` middleware now checks `users.account_status` on every authenticated request (see §6) — this is what makes ADM.003 actually effective, not a database change.

## 6. RLS/Security Results
- No member-scoped or admin-scoped **UPDATE** policy exists on `users` at all (verified: a member's direct `account_status` update attempt via PostgREST is rejected). ADM.003's write therefore uses service-role, narrowly scoped to `account_status` (+`is_deleted`/`deleted_at` only for the DELETED transition) — mirrors the same pattern already used for 4G's subscription cancellation, documented in the repository header.
- **Real gap found and fixed**: `account_status` had no effect on anything at request time — a SUSPENDED/BANNED account could still call every protected endpoint with an already-issued JWT, and (confirmed by test before fixing) could still complete a brand-new login and receive a fresh valid JWT (Supabase Auth's own session issuance is not wired to this column — that specific piece remains a documented, unresolved gap, see §13). **Fixed the reachable half**: `requireAuth` now denies (401) any request from a non-`ACTIVE` account, regardless of how "fresh" the JWT is. Test-verified: a token issued before suspension, and a brand-new token issued after suspension via a normal login, are both denied on their very next API call.
- Transactions: admin SELECT-only (test-verified UPDATE attempt rejected); no admin INSERT/DELETE either.
- Audit logs: admin SELECT-only; INSERT is `service_role`-only (unchanged from 3B/4F).

## 7. IDOR Results
`/admin/members/{id}` and `/admin/members/{id}/status` with an unknown UUID both return 404, not a 500 or a data leak. No endpoint in this module accepts a client-supplied `adminId`/`role`/`scope`/`createdBy` for anything — test-verified: sending spoofed values in the request body during a status change has no effect, and the audit log records the real, JWT-derived admin id.

## 8. Concurrency Results
Two admins (one ADMIN, one SUPER_ADMIN) changing the same member's status simultaneously: **this is fundamentally different from Verification's optimistic-concurrency case** — `account_status` is a single column that can only ever hold one value, so there is no "both succeeded and now the row is contradictory" failure mode possible by construction (unlike verification's separate status+reviewed_by+reviewed_at needing a guard). Test-verified: both requests may legitimately succeed (last write wins), the final status is always exactly one of the two attempted values, and every change that reached the database is still audited (no admin action silently lost).

## 9. Automated Test Results
**161/161 pass** (139 existing + 22 new admin tests), all against real local Supabase. Includes: full RBAC matrix (MEMBER denied, ADMIN allowed, SUPER_ADMIN allowed, ADMIN denied a genuine SUPER_ADMIN-only DB operation), the `security_invoker` view fix verified directly, spoofed-role/spoofed-adminId rejection, the suspension-effectiveness fix (before-and-after), 409 on redundant status changes, 400 on the frontend mock's non-existent `BLOCKED` status value, read-only enforcement on transactions/audit-logs, and confirmation that `/admin/verification/*` still resolves to the unmodified Verification module.

## 10. Swagger Results
50 total documented paths (up from 45 at end of 4G); all 5 new Admin paths present (`Admin` tag), verified live against a running server at `/api/docs` (200).

## 11. Frontend Compatibility Findings
1. **`users.account_status` real values are `ACTIVE`/`SUSPENDED`/`DELETED`/`BANNED`.** The frontend mock (`MemberDTO.status`, `src/domain/member/types.ts`) and `docs/API-REQUIREMENTS.md`'s own example both list `PENDING_APPROVAL`/`BLOCKED`/`REPORTED`/`ARCHIVED` — none of which exist at the database layer. The real UI action (`admin/members/page.tsx`'s Suspend/Activate button) already only ever toggles `ACTIVE`↔`SUSPENDED`, which *does* match — the mismatch is confined to the extra mock-only tab/filter values, not the actual wired behavior.
2. The mock's `verificationLevel` field uses fabricated descriptive strings ("Level 3 Govt ID"). The real field returns `verification_documents.status` (`APPROVED`/`PENDING`/`NOT_STARTED`/etc.) — not a level number, since `verification_level` is unused beyond 0 (a gap already flagged in 4F).
3. `member.api.ts`'s mock ids are display strings (`"#1001"`); real ids are UUIDs.
4. `src/app/admin/reports/page.tsx` is entirely mock/CSV-export-driven with no corresponding documented API (`ADM.*` has no reports endpoint) — out of scope, not built.
5. `src/stores/admin.store.ts`'s `securityPolicy`/`systemSettings`/`workflowRules` correspond to `SUP.003`/`SUP.004`/`SUP.005` (Super Admin) — mock-only today, deferred per §12.
6. No "approve profile" UI action was found anywhere in the audited Admin frontend, yet `user_profiles.is_profile_approved` defaults `FALSE` and an `"Admins approve profiles"` RLS UPDATE policy already exists from Checkpoint 3B/4B — this capability exists at the DB layer with no exposed endpoint and no UI trigger. Not built here (nothing requires it); flagged as a pre-existing gap in §13, not a new one introduced this checkpoint.

## 12. Super Admin Dependencies
Audited, not implemented:
- **SUP.001 (Platform Stats)**, **SUP.002 (Manage Admins — CRUD on `admin_users`)**, **SUP.003 (Permissions)**, **SUP.004 (Feature Flags)**, **SUP.005 (Platform Settings)** — all mock-only in the frontend (`src/stores/admin.store.ts`, `src/api/settings.api.ts`), all `SUPER_ADMIN`-only per docs.
- `admin_users` CRUD (create/deactivate an admin, assign `admin_role`) is entirely unbuilt at the app layer — only the underlying RLS (`"Super admin manages admin users"`) exists and was verified in this checkpoint's tests, but no route wraps it.
- Business/security/system settings (`src/domain/settings/types.ts`, `src/stores/admin.store.ts`'s `SecurityPolicy`/`SystemSettings`) have no backing table found anywhere in the validated schema — would need a genuine schema gap analysis in the Super Admin checkpoint, not assumed here.

## 13. Remaining Risks
- **Supabase Auth login/session issuance is still independent of `account_status`** — a suspended/banned member can still complete a brand-new login and receive a valid JWT (confirmed by test). `requireAuth`'s per-request check (§6) closes the practical gap (every subsequent API call is denied), but the login response itself does not yet reflect the account's real state. A full fix would need a Supabase Auth hook or a login-time check in `auth.service.ts` — flagged for the next checkpoint that touches Auth, not fixed here (out of this checkpoint's stated scope, and touching `auth.service.ts`'s already-approved login flow non-trivially warrants its own review).
- `is_profile_approved` has no exposed admin endpoint or UI trigger anywhere audited (§11.6) — pre-existing, not newly introduced.
- ADM.007 (refund) and Super Admin's admin-CRUD/settings surfaces remain unbuilt, by design — real gaps for their respective future checkpoints, not silently resolved.
- `admin_member_directory`'s `tier`/`verification_status` reflect only the LATEST subscription/verification row — correct today (verification is `UNIQUE(user_id)`; subscriptions has no such constraint yet, consistent with 4G's own noted risk).

## 14. Recommendation for Checkpoint 4I
**Payments** — it directly unblocks two things already built and waiting: Subscriptions' `PaymentGatewayProvider` seam (4G) and Admin's read-only transactions/refund boundary (ADM.006 built, ADM.007 deliberately deferred here). Super Admin can follow once Payments' financial surfaces exist, since several Super Admin dependencies (SUP.001 stats, SUP.005 settings) are lower-risk without a real payment flow in place yet.
