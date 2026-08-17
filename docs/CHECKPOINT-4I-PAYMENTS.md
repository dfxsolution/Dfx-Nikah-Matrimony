# CHECKPOINT 4I — Payments

## Pre-coding audit
Reviewed `docs/API-REQUIREMENTS.md` PAY.001/002, `docs/CHECKPOINT-4G-SUBSCRIPTIONS.md`'s `PaymentGatewayProvider` seam, `docs/CHECKPOINT-4H-ADMIN.md`'s deferred ADM.007. Audited the frontend: `src/app/(app)/premium/page.tsx` (mock `confirmSubscription` — local state only, no gateway call), `src/api/payment.api.ts` (read-only mock transaction list, no order/confirm calls), `src/domain/payment/types.ts`, `src/app/admin/payments/page.tsx` / `src/app/admin/integrations/page.tsx` (descriptive text only). **No Razorpay integration exists anywhere in the frontend** — confirmed by an exhaustive grep, not assumed.

## 1. Exact Payment APIs
| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/payments/intent` | Bearer | PAY.001 — extended request (see below) |
| POST | `/payments/confirm` | Bearer | PAY.002 — extended request (see below) |
| POST | `/payments/webhook/razorpay` | Signature (not JWT) | Referenced by PAY.002's own note ("Webhooks: Handle Razorpay/Stripe webhooks for async confirmation") but never given an exact path — classified here as a necessary inventory addition, not silently invented |

**Two necessary, explicitly-flagged deviations from the literal docs** (both security-driven, not silent):
1. **PAY.001** request is documented as `{planId, currency}` — missing `billingCycle` entirely, which is structurally required (a plan has separate monthly/quarterly/yearly prices). Extended to require it.
2. **PAY.002** request is documented as `{paymentId, orderId}` — no signature field. Implementing it exactly as written would mean activating a subscription from two unverified client-supplied strings, directly contradicting this checkpoint's own "Payment Verification" requirement. Extended to require `signature` (Razorpay Checkout's `razorpay_signature`).

## 2. Razorpay Architecture
```
Subscription/Payment Service (payment.service.ts)
        ↓
PaymentGatewayProvider (subscription.provider.ts — the SAME seam from 4G, extended)
        ↓
RazorpayPaymentGateway (real) | NotConfiguredPaymentGateway (active in this environment)
```
No Razorpay-specific code exists in `payment.service.ts` or `subscription.service.ts` — both call only the interface (`createOrder`, `verifyPaymentSignature`, `verifyWebhookSignature`). `subscription.service.ts`'s `upgradePlan()` (SUB.003) is **unchanged in observable behavior** — it still only returns 503; the real, working flow lives entirely under `/payments/*`. Flagged, not silently resolved: SUB.003's documented response (`{success, paymentUrl}`) and PAY.001's (`clientSecret/orderId/amount/currency/keyId`) are two incompatible contracts for conceptually the same action — redesigning SUB.003's contract was out of scope without your explicit sign-off.

## 3. Order Lifecycle
```
Order created (transactions row, status=PENDING, gateway_order_id set)
        ≠
Payment successful (signature verified — PAY.002 or webhook)
        ≠
Subscription active (activate_subscription_from_payment() — one atomic DB function)
```
Never marks a subscription `ACTIVE` at order-creation time. A failed/unconfigured order creation marks the `PENDING` row `FAILED` immediately (never left dangling).

## 4. Payment Verification
- **PAY.002**: `RazorpayPaymentGateway.verifyPaymentSignature(orderId, paymentId, signature)` — HMAC-SHA256 of `orderId|paymentId` with the server-side key secret, compared via `crypto.timingSafeEqual` (constant-time, not `===`). An invalid/fabricated signature marks the transaction `FAILED` and returns 401 — never activates.
- Validates the order↔payment↔user↔plan↔amount relationship: the transaction row (looked up by `gateway_order_id`) already encodes the plan/amount/user from order-creation time; `txn.user_id !== callerId` → 404 (no existence leak); a non-`PENDING` transaction → 409.

## 5. Webhook Handling
`POST /payments/webhook/razorpay` — **not** gated by `requireAuth` (Razorpay has no user JWT). Authenticated instead by `verifyRazorpayWebhook` middleware: HMAC-SHA256 of the **raw** request body (captured via `express.json()`'s `verify` callback in `app.ts`, exact bytes Razorpay signed) against the webhook secret. An invalid/missing signature → 401, before the controller ever runs. Handles `payment.captured` (activate) and `payment.failed` (mark FAILED); an unrecognized event type or an unknown `order_id` is acknowledged with 200, never a 500 (prevents Razorpay retry storms without ever trusting an unverified claim).

## 6. Idempotency
`activate_subscription_from_payment()` (migration `20260813002000`, plpgsql, `SECURITY DEFINER`) is the **single** place that flips a transaction to `SUCCESS` and creates a subscription. `SELECT ... FOR UPDATE` row-locks the transaction; if already `SUCCESS`, returns the existing result (`already_processed: true`) instead of creating a second subscription. Test-verified: 5 simultaneous calls on the *same* transaction (simulating confirm+webhook racing) → exactly 1 subscription, exactly 1 notification, all 5 results point at the same subscription id. Confirming an already-`SUCCESS` payment via PAY.002 a second time returns the same success response without re-activating.

## 7. Subscription Activation
Only `activate_subscription_from_payment()` can create an `ACTIVE` subscription from a payment; it is `SECURITY DEFINER` with `EXECUTE` granted **only to `service_role`** (`REVOKE ALL FROM PUBLIC`). It derives `plan_id`/`billing_cycle` from the transaction's own `metadata` (written server-side at order-creation, never from a webhook/confirm parameter). Never reachable from `isPremium`/`paymentSuccess`/any client-writable field — no such field exists anywhere in this module.

## 8. Financial Security
- `transactions` has **no member SELECT/UPDATE/INSERT policy at all** (unchanged since 3B) — even the owning member cannot read their own row directly; every read/write in this module goes through service-role with ownership enforced explicitly in application code (`txn.user_id !== callerId`). Test-verified: a member cannot mark their own transaction `SUCCESS`, change its `amount`, or reassign its `user_id` via direct PostgREST calls.
- **Real gap found and fixed**: no DB-level bound existed on a user accumulating multiple simultaneously-`ACTIVE` subscriptions — the exact risk 4G's own report flagged. Added `subscriptions_one_active_per_user` (partial unique index, migration `20260813002000`). Test-verified: two *different* `PENDING` transactions for the same user racing to activate → exactly 1 succeeds, the other hits the constraint and is translated to a clean 409 (same `23505`→`ConflictError` pattern already used for Interests/Verification/Messaging), never a raw 500.
- Amount/currency are **always** server-derived from `subscription_plans` — test-verified that a client-supplied `amount: 1, price: 0.01, currency: 'INR'` has zero effect on what gets persisted (`19.99`/`USD`).
- **Currency ambiguity, not resolved by guessing**: the Premium page displays USD, the admin transactions mock displays INR, `subscription_plans` has no currency column, and PAY.001's docs include a client-suppliable `currency` field with no stated multi-currency requirement. Per instruction #12: one fixed currency (`USD`, matching `transactions.currency`'s own DB default) is used; the client's `currency` field is accepted for shape-compatibility only and never affects the charge. Flagged for product clarification, not invented.

## 9. Security/IDOR Results
Member cannot fabricate a successful payment (garbage signature → 401, transaction `FAILED`, no subscription created); cannot activate a subscription without a signature (400, zod validation); cannot modify price/amount/ownership on `transactions`; member B cannot confirm/read member A's payment by guessing an `orderId` (404, not 403 — no existence leak); invalid webhook signature rejected (401) in every case tested, including one that supplies a signature header with no valid secret to check it against; invalid JWT rejected on both authenticated payment endpoints.

## 10. Concurrency Results
Covered in §6/§8: same-transaction race (idempotent, 1 winner) and different-transaction race (unique-index-enforced, 1 winner + 1 clean conflict). A **real, reproducible test-infrastructure bug was found and fixed** during this work (not an application bug): `transactions.user_id` is `ON DELETE RESTRICT` (correct, deliberate, for financial-record immutability) — test cleanup that deletes a user without first deleting their transaction rows fails silently, orphaning rows across every subsequent test run and eventually colliding on `gateway_payment_id`'s database-wide `UNIQUE` constraint. Fixed by explicit transaction cleanup before user deletion in every affected test, and by suffixing every literal test identifier with a per-run token — verified durable by running the full suite three times consecutively against the same persistent local DB with 190/190 passing each time.

## 11. Automated Test Results
**190/190 pass** (161 existing + 29 new payment tests), run three consecutive times against the same persistent local Supabase instance to confirm no flakiness/leftover-state issues (see §10). Tests are explicitly split into (1) DB/logic tests against real local Supabase, (2) crypto unit tests directly against `RazorpayPaymentGateway` with fake test-only secrets (no network calls), and (3) real Razorpay sandbox tests — **none**, see §14.

## 12. Swagger Results
53 total documented paths (up from 50 at end of 4H); all 3 new payment paths present under the `Payments` tag; `Admin`'s existing `/admin/payments/transactions` unaffected; verified live at `/api/docs` (200).

## 13. Frontend Compatibility Findings
1. `src/app/(app)/premium/page.tsx`'s `confirmSubscription` is pure local state — no Razorpay Checkout SDK, no order-creation call, no confirm call anywhere. Full integration is a future checkpoint's work.
2. PAY.001's documented `clientSecret` field has no Razorpay equivalent — mapped to `orderId` here (documented in `payment.types.ts`); the frontend will need `orderId`+`keyId` to open Razorpay Checkout's JS modal, not a redirect URL.
3. `src/api/payment.api.ts`'s mock transaction shows `currency: 'INR'`; this implementation is USD-only (see §8's currency-ambiguity finding) — needs product/frontend reconciliation.
4. `SUB.003`/`/subscriptions/upgrade` (4G) and PAY.001/`/payments/intent` (this checkpoint) both conceptually mean "start paying for a plan" with incompatible response shapes — the frontend should be wired to PAY.001, not SUB.003, once real integration begins.

## 14. Razorpay Test/Sandbox Results
**None run.** No real Razorpay sandbox account or credentials were available while building this checkpoint. `RazorpayPaymentGateway.createOrder()`'s actual HTTP call to Razorpay's `orders.create` API is implemented (using the official `razorpay` npm SDK) but **entirely unverified against the real provider** — this is the single largest remaining risk from this checkpoint (see §16). Everything else — signature verification (both payment and webhook), the activation function's atomicity/idempotency, and every security/IDOR/concurrency test — was verified against real local Postgres and real (test-only, clearly-fake) HMAC secrets, never a mocked database and never a fabricated "Razorpay said yes."

## 15. Refund Status
**Not implemented**, per your explicit instruction and 4H's own deferral of ADM.007. No refund business rules (partial/full/cancellation-eligibility) were invented. `transactions.refund_id`/`refund_reason`/`refund_amount`/`refunded_at` columns already exist in the validated schema (3B) and remain unused by any code path — ready for a future Payments/Refunds checkpoint to build against without a schema change.

## 16. Remaining Risks
- **`RazorpayPaymentGateway.createOrder()` has never been exercised against Razorpay's real API** — the SDK call shape (amount in minor units, currency, receipt) is implemented per Razorpay's documented contract but not sandbox-verified. Must be tested against a real Razorpay test-mode account before any production use.
- Currency ambiguity (§8) needs a product decision, not another guess.
- SUB.003/PAY.001 contract duplication (§13.4) needs a decision on which one the frontend actually integrates against.
- A captured payment that loses the unique-active-subscription race (§8, §10) is marked as a clean conflict but the underlying Razorpay payment was genuinely captured — flagged explicitly in the thrown error message as needing "manual reconciliation"; no automated refund-on-conflict path exists (would require the Refunds work in §15).
- Refunds, Super Admin, and frontend integration remain entirely unbuilt, by design.

## 17. Recommendation for Checkpoint 4J
**Super Admin** (audited-only dependencies from 4H: `admin_users` CRUD, platform stats, feature flags, business settings) — the next domain with real, already-identified schema/RLS work waiting (the RLS already exists for admin management; only the route/service layer is missing), and lower risk than attempting a live Razorpay sandbox integration without credentials. Recommend sourcing real Razorpay test-mode credentials before any further Payments work continues.
