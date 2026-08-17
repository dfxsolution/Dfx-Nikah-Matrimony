import crypto from 'crypto';
import request from 'supertest';
import { createApp } from '../src/app';
import { getServiceRoleClient } from '../src/config/supabase';
import { RazorpayPaymentGateway } from '../src/modules/subscription/subscription.provider';
import * as paymentRepo from '../src/repositories/payment.repository';
import { activateFromVerifiedPayment } from '../src/modules/payment/payment.service';
import { deleteTestUser, uniqueTestEmail } from './testUtils';

const app = createApp();

// Unique per test-file RUN — not per test-case — because transactions.user_id
// is ON DELETE RESTRICT (deliberately, for financial-record immutability;
// see 3B/migration 20260812000700). A hardcoded literal gateway_order_id
// reused across repeated `npm test` runs against the SAME persistent local
// DB would silently accumulate duplicate rows (deleteTestUser's
// auth.admin.deleteUser call fails and is swallowed by its own
// `.catch(() => undefined)` whenever a transaction row still references
// that user) — findByGatewayOrderId's `.maybeSingle()` then errors on
// "multiple rows returned". Fixed by (1) suffixing every literal order id
// with RUN_ID, and (2) explicitly deleting this run's transaction rows
// before deleting the user, everywhere a transaction was created — see
// cleanupPaymentUser() below.
const RUN_ID = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

async function createMember(email: string) {
  const reg = await request(app).post('/api/v1/auth/register').send({ email, password: 'TestPass123!', firstName: 'Jest', lastName: 'Pay' });
  return { token: reg.body.data.token as string, userId: reg.body.data.user.id as string };
}

async function getPlanId(name: 'FREE' | 'GOLD' | 'PLATINUM'): Promise<string> {
  const { data } = await getServiceRoleClient().from('subscription_plans').select('id').eq('name', name).single();
  return data!.id as string;
}

/** Test-only fixture: inserts a PENDING transaction, mirroring what createPaymentIntent produces, without making any real Razorpay network call. */
async function insertPendingTransaction(userId: string, planId: string, billingCycle = 'MONTHLY') {
  return paymentRepo.insertPendingTransaction(getServiceRoleClient(), {
    user_id: userId,
    amount: 999,
    currency: 'INR',
    payment_gateway: 'RAZORPAY',
    description: `GOLD (${billingCycle})`,
    metadata: { planId, billingCycle },
  });
}

/** Deletes this user's transaction rows first (required — see the RUN_ID comment above) then the user itself. */
async function cleanupPaymentUser(email: string, userId: string) {
  await getServiceRoleClient().from('transactions').delete().eq('user_id', userId);
  await deleteTestUser(email);
}

describe('Payments module (against real local Supabase — no mocks)', () => {
  const emails = { memberA: uniqueTestEmail('pay_a'), memberB: uniqueTestEmail('pay_b') };
  let memberA: { token: string; userId: string };
  let memberB: { token: string; userId: string };
  let goldPlanId: string;

  beforeAll(async () => {
    memberA = await createMember(emails.memberA);
    memberB = await createMember(emails.memberB);
    goldPlanId = await getPlanId('GOLD');
  });

  afterAll(async () => {
    await cleanupPaymentUser(emails.memberA, memberA.userId);
    await cleanupPaymentUser(emails.memberB, memberB.userId);
  });

  // ===========================================================================
  // (1) DATABASE/LOGIC TESTS — real local Supabase, no real Razorpay network calls
  // ===========================================================================

  describe('DB/logic: PAY.001 create intent', () => {
    it('unauthenticated / invalid JWT rejected', async () => {
      expect((await request(app).post('/api/v1/payments/intent').send({ planId: goldPlanId, billingCycle: 'MONTHLY' })).status).toBe(401);
      expect(
        (await request(app).post('/api/v1/payments/intent').set('Authorization', 'Bearer garbage').send({ planId: goldPlanId, billingCycle: 'MONTHLY' })).status,
      ).toBe(401);
    });

    it('rejects an unknown plan — never fabricates an order', async () => {
      const res = await request(app)
        .post('/api/v1/payments/intent')
        .set('Authorization', `Bearer ${memberB.token}`)
        .send({ planId: '00000000-0000-0000-0000-000000000000', billingCycle: 'MONTHLY' });
      expect(res.status).toBe(404);
    });

    it('rejects the FREE plan', async () => {
      const freePlanId = await getPlanId('FREE');
      const res = await request(app).post('/api/v1/payments/intent').set('Authorization', `Bearer ${memberB.token}`).send({ planId: freePlanId, billingCycle: 'MONTHLY' });
      expect(res.status).toBe(400);
    });

    it('ignores a client-supplied amount/price/currency entirely — no such field is even read for pricing', async () => {
      // Sends fields that, if trusted, would represent a price-tampering attack.
      const res = await request(app)
        .post('/api/v1/payments/intent')
        .set('Authorization', `Bearer ${memberB.token}`)
        .send({ planId: goldPlanId, billingCycle: 'MONTHLY', amount: 1, price: 0.01, currency: 'USD' });
      // Genuinely 503 in THIS environment (no Razorpay credentials configured) —
      // but the important assertion is what got persisted server-side below.
      expect(res.status).toBe(503);

      const { data: txn } = await getServiceRoleClient()
        .from('transactions')
        .select('amount, currency')
        .eq('user_id', memberB.userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      expect(Number(txn!.amount)).toBe(999); // the REAL GOLD/MONTHLY price from subscription_plans, never "1"
      expect(txn!.currency).toBe('INR'); // authoritative currency, never the spoofed "USD"
    });

    it('a genuinely unconfigured gateway returns 503, and the PENDING transaction is marked FAILED, not left dangling', async () => {
      const email = uniqueTestEmail('pay_503');
      const user = await createMember(email);
      const res = await request(app).post('/api/v1/payments/intent').set('Authorization', `Bearer ${user.token}`).send({ planId: goldPlanId, billingCycle: 'MONTHLY' });
      expect(res.status).toBe(503);
      expect(res.body.code).toBe('PAYMENT_GATEWAY_NOT_CONFIGURED');

      const { data: txn } = await getServiceRoleClient().from('transactions').select('status, error_message').eq('user_id', user.userId).single();
      expect(txn!.status).toBe('FAILED');
      expect(txn!.error_message).toBe('PAYMENT_GATEWAY_NOT_CONFIGURED');

      // No subscription was created from a failed order.
      const { data: subs } = await getServiceRoleClient().from('subscriptions').select('id').eq('user_id', user.userId);
      expect((subs ?? []).length).toBe(0);

      await cleanupPaymentUser(email, user.userId);
    });

    it('rejects starting an order while already entitled (fixes the risk flagged in the 4G report)', async () => {
      const email = uniqueTestEmail('pay_already_active');
      const user = await createMember(email);
      await getServiceRoleClient()
        .from('subscriptions')
        .insert({ user_id: user.userId, plan_id: goldPlanId, billing_cycle: 'MONTHLY', status: 'ACTIVE', start_date: new Date().toISOString().slice(0, 10) });

      const res = await request(app).post('/api/v1/payments/intent').set('Authorization', `Bearer ${user.token}`).send({ planId: goldPlanId, billingCycle: 'MONTHLY' });
      expect(res.status).toBe(409);

      await cleanupPaymentUser(email, user.userId);
    });
  });

  describe('DB/logic: activation atomicity + idempotency (instructions #9/#10/#20)', () => {
    it('activating a PENDING transaction creates exactly one subscription, marks the transaction SUCCESS, and emits a real PAYMENT_SUCCESS notification', async () => {
      const email = uniqueTestEmail('pay_activate');
      const user = await createMember(email);
      const txn = await insertPendingTransaction(user.userId, goldPlanId);

      const result = await activateFromVerifiedPayment(txn, `pay_fake_test_id_1_${RUN_ID}`);
      expect(result.already_processed).toBe(false);
      expect(result.subscription_id).toBeTruthy();

      const { data: sub } = await getServiceRoleClient().from('subscriptions').select('status, user_id, plan_id').eq('id', result.subscription_id).single();
      expect(sub!.status).toBe('ACTIVE');
      expect(sub!.user_id).toBe(user.userId);
      expect(sub!.plan_id).toBe(goldPlanId);

      const { data: txnRow } = await getServiceRoleClient().from('transactions').select('status, subscription_id, gateway_payment_id').eq('id', txn.id).single();
      expect(txnRow!.status).toBe('SUCCESS');
      expect(txnRow!.subscription_id).toBe(result.subscription_id);
      expect(txnRow!.gateway_payment_id).toBe(`pay_fake_test_id_1_${RUN_ID}`);

      // CROSS-DOMAIN: a real notification via the shared service, never a direct insert.
      const notif = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${user.token}`);
      expect(notif.body.data.some((n: { type: string }) => n.type === 'PAYMENT_SUCCESS')).toBe(true);

      // CROSS-DOMAIN: Profile isPremium now reflects the real, payment-activated subscription.
      const profile = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${user.token}`);
      expect(profile.body.data.isPremium).toBe(true);

      await cleanupPaymentUser(email, user.userId);
    });

    it('idempotent: activating the SAME transaction twice never creates a second subscription or a second notification', async () => {
      const email = uniqueTestEmail('pay_idempotent');
      const user = await createMember(email);
      const txn = await insertPendingTransaction(user.userId, goldPlanId);

      const first = await activateFromVerifiedPayment(txn, `pay_fake_test_id_2_${RUN_ID}`);
      const second = await activateFromVerifiedPayment(txn, `pay_fake_test_id_2_${RUN_ID}`);

      expect(first.already_processed).toBe(false);
      expect(second.already_processed).toBe(true);
      expect(second.subscription_id).toBe(first.subscription_id); // same subscription, not a new one

      const { count: subCount } = await getServiceRoleClient()
        .from('subscriptions')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.userId);
      expect(subCount).toBe(1);

      const { count: notifCount } = await getServiceRoleClient()
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.userId)
        .eq('type', 'PAYMENT_SUCCESS');
      expect(notifCount).toBe(1); // not 2 — the second (already-processed) call never re-notifies

      await cleanupPaymentUser(email, user.userId);
    });

    it('concurrency: N simultaneous activation calls on the SAME transaction (confirm+webhook racing) produce exactly one subscription and one notification', async () => {
      const email = uniqueTestEmail('pay_concurrent_same_txn');
      const user = await createMember(email);
      const txn = await insertPendingTransaction(user.userId, goldPlanId);

      const results = await Promise.all(Array.from({ length: 5 }, () => activateFromVerifiedPayment(txn, `pay_fake_test_id_race_${RUN_ID}`)));
      const winners = results.filter((r) => !r.already_processed);
      expect(winners.length).toBe(1); // exactly one call actually created the subscription

      const subscriptionIds = new Set(results.map((r) => r.subscription_id));
      expect(subscriptionIds.size).toBe(1); // every result points at the SAME subscription — never two

      const { count: subCount } = await getServiceRoleClient()
        .from('subscriptions')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.userId);
      expect(subCount).toBe(1);

      await cleanupPaymentUser(email, user.userId);
    });

    it('concurrency: two DIFFERENT PENDING transactions for the same user racing to activate — the partial unique index prevents a second ACTIVE row (translated to a clean 409, not a raw 500)', async () => {
      const email = uniqueTestEmail('pay_concurrent_diff_txn');
      const user = await createMember(email);
      const txnA = await insertPendingTransaction(user.userId, goldPlanId);
      const txnB = await insertPendingTransaction(user.userId, goldPlanId);

      const results = await Promise.allSettled([activateFromVerifiedPayment(txnA, `pay_fake_a_${RUN_ID}`), activateFromVerifiedPayment(txnB, `pay_fake_b_${RUN_ID}`)]);
      const fulfilled = results.filter((r) => r.status === 'fulfilled');
      const rejected = results.filter((r) => r.status === 'rejected');
      expect(fulfilled.length).toBe(1); // exactly one transaction's activation succeeded
      expect(rejected.length).toBe(1); // the other hit the unique-active-subscription constraint, cleanly

      const { count: activeCount } = await getServiceRoleClient()
        .from('subscriptions')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.userId)
        .eq('status', 'ACTIVE');
      expect(activeCount).toBe(1); // never two ACTIVE subscriptions for the same user

      await cleanupPaymentUser(email, user.userId);
    });

    it('an unknown gateway_order_id in a webhook payload is a quiet no-op, not an error (prevents leaking which orders exist)', async () => {
      const { handleRazorpayWebhookEvent } = await import('../src/modules/payment/payment.service');
      await expect(
        handleRazorpayWebhookEvent({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_x', order_id: 'order_does_not_exist' } } } }),
      ).resolves.toBeUndefined();
    });

    it('an unrecognized event type is ignored, not an error', async () => {
      const email = uniqueTestEmail('pay_unrecognized_event');
      const user = await createMember(email);
      const txn = await insertPendingTransaction(user.userId, goldPlanId);
      await getServiceRoleClient().from('transactions').update({ gateway_order_id: `order_test_unrecognized_${RUN_ID}` }).eq('id', txn.id);

      const { handleRazorpayWebhookEvent } = await import('../src/modules/payment/payment.service');
      await expect(
        handleRazorpayWebhookEvent({ event: 'order.paid', payload: { payment: { entity: { id: 'pay_x', order_id: `order_test_unrecognized_${RUN_ID}` } } } }),
      ).resolves.toBeUndefined();

      const { data: unchanged } = await getServiceRoleClient().from('transactions').select('status').eq('id', txn.id).single();
      expect(unchanged!.status).toBe('PENDING'); // untouched by the irrelevant event

      await cleanupPaymentUser(email, user.userId);
    });

    it('payment.failed marks the transaction FAILED without touching subscriptions', async () => {
      const email = uniqueTestEmail('pay_failed_event');
      const user = await createMember(email);
      const txn = await insertPendingTransaction(user.userId, goldPlanId);
      await getServiceRoleClient().from('transactions').update({ gateway_order_id: `order_test_failed_${RUN_ID}` }).eq('id', txn.id);

      const { handleRazorpayWebhookEvent } = await import('../src/modules/payment/payment.service');
      await handleRazorpayWebhookEvent({ event: 'payment.failed', payload: { payment: { entity: { id: 'pay_failed_x', order_id: `order_test_failed_${RUN_ID}` } } } });

      const { data: row } = await getServiceRoleClient().from('transactions').select('status').eq('id', txn.id).single();
      expect(row!.status).toBe('FAILED');

      const { data: subs } = await getServiceRoleClient().from('subscriptions').select('id').eq('user_id', user.userId);
      expect((subs ?? []).length).toBe(0);

      await cleanupPaymentUser(email, user.userId);
    });
  });

  describe('DB/logic: PAY.002 confirm — ownership, financial-record protection', () => {
    it('unauthenticated / invalid JWT rejected', async () => {
      expect((await request(app).post('/api/v1/payments/confirm').send({ orderId: 'x', paymentId: 'y', signature: 'z' })).status).toBe(401);
    });

    it('rejects a request missing the required signature field (extended beyond the literal docs, deliberately)', async () => {
      const res = await request(app).post('/api/v1/payments/confirm').set('Authorization', `Bearer ${memberA.token}`).send({ orderId: 'x', paymentId: 'y' });
      expect(res.status).toBe(400);
    });

    it('IDOR: member B cannot confirm/see member A\'s payment by guessing an orderId', async () => {
      const txnA = await insertPendingTransaction(memberA.userId, goldPlanId);
      await getServiceRoleClient().from('transactions').update({ gateway_order_id: `order_idor_test_${RUN_ID}` }).eq('id', txnA.id);

      const res = await request(app)
        .post('/api/v1/payments/confirm')
        .set('Authorization', `Bearer ${memberB.token}`)
        .send({ orderId: `order_idor_test_${RUN_ID}`, paymentId: 'pay_idor', signature: 'irrelevant-because-ownership-fails-first' });
      expect(res.status).toBe(404); // not 403 — no existence leak

      const { data: unchanged } = await getServiceRoleClient().from('transactions').select('status').eq('id', txnA.id).single();
      expect(unchanged!.status).toBe('PENDING'); // member B's attempt had zero effect
    });

    it('member cannot mark their own transaction SUCCESS via a fabricated/garbage signature — this environment has no configured gateway, so verification always fails closed', async () => {
      const email = uniqueTestEmail('pay_fake_success');
      const user = await createMember(email);
      const txn = await insertPendingTransaction(user.userId, goldPlanId);
      await getServiceRoleClient().from('transactions').update({ gateway_order_id: `order_fake_success_test_${RUN_ID}` }).eq('id', txn.id);

      const res = await request(app)
        .post('/api/v1/payments/confirm')
        .set('Authorization', `Bearer ${user.token}`)
        .send({ orderId: `order_fake_success_test_${RUN_ID}`, paymentId: 'pay_x', signature: 'totally-fabricated-signature-string' });
      expect(res.status).toBe(401); // verifyPaymentSignature() always returns false when unconfigured

      const { data: row } = await getServiceRoleClient().from('transactions').select('status').eq('id', txn.id).single();
      expect(row!.status).toBe('FAILED'); // marked failed, never SUCCESS

      const { data: subs } = await getServiceRoleClient().from('subscriptions').select('id').eq('user_id', user.userId);
      expect((subs ?? []).length).toBe(0); // no subscription was ever activated from the fabricated attempt

      await cleanupPaymentUser(email, user.userId);
    });

    it('member cannot directly write to transactions via PostgREST — mark successful, change amount, change ownership (financial immutability, unchanged since 3B)', async () => {
      const { createClient } = await import('@supabase/supabase-js');
      const memberScoped = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
        global: { headers: { Authorization: `Bearer ${memberA.token}` } },
      });
      const txn = await insertPendingTransaction(memberA.userId, goldPlanId);

      const markSuccess = await memberScoped.from('transactions').update({ status: 'SUCCESS' }).eq('id', txn.id).select();
      expect((markSuccess.data ?? []).length === 0 || markSuccess.error !== null).toBe(true);

      const changeAmount = await memberScoped.from('transactions').update({ amount: 0.01 }).eq('id', txn.id).select();
      expect((changeAmount.data ?? []).length === 0 || changeAmount.error !== null).toBe(true);

      const changeOwner = await memberScoped.from('transactions').update({ user_id: memberB.userId }).eq('id', txn.id).select();
      expect((changeOwner.data ?? []).length === 0 || changeOwner.error !== null).toBe(true);

      const { data: unchanged } = await getServiceRoleClient().from('transactions').select('status, amount, user_id').eq('id', txn.id).single();
      expect(unchanged!.status).toBe('PENDING');
      expect(Number(unchanged!.amount)).toBe(999);
      expect(unchanged!.user_id).toBe(memberA.userId);
    });

    it('a member cannot read even their OWN transaction row directly (transactions has no member-SELECT policy at all — by design since 3B)', async () => {
      const { createClient } = await import('@supabase/supabase-js');
      const memberScoped = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
        global: { headers: { Authorization: `Bearer ${memberA.token}` } },
      });
      const { data } = await memberScoped.from('transactions').select('id').eq('user_id', memberA.userId);
      expect((data ?? []).length).toBe(0);
    });

    it('idempotent: confirming an already-SUCCESS payment returns success without re-activating', async () => {
      const email = uniqueTestEmail('pay_confirm_idempotent');
      const user = await createMember(email);
      const txn = await insertPendingTransaction(user.userId, goldPlanId);
      await getServiceRoleClient().from('transactions').update({ gateway_order_id: `order_confirm_idem_${RUN_ID}` }).eq('id', txn.id);
      const refreshed = await getServiceRoleClient().from('transactions').select('*').eq('id', txn.id).single();
      await activateFromVerifiedPayment(refreshed.data as never, `pay_confirm_idem_${RUN_ID}`);

      const res = await request(app)
        .post('/api/v1/payments/confirm')
        .set('Authorization', `Bearer ${user.token}`)
        .send({ orderId: `order_confirm_idem_${RUN_ID}`, paymentId: `pay_confirm_idem_${RUN_ID}`, signature: 'irrelevant-already-success' });
      expect(res.status).toBe(200);
      expect(res.body.data.success).toBe(true);

      const { count } = await getServiceRoleClient().from('subscriptions').select('id', { count: 'exact', head: true }).eq('user_id', user.userId);
      expect(count).toBe(1); // still exactly one — the idempotent path never re-activates

      await cleanupPaymentUser(email, user.userId);
    });
  });

  describe('DB/logic: webhook route authentication (instruction #19 — fails CLOSED, never "unauthenticated and trusted")', () => {
    it('any request to the webhook route is rejected in this environment (no Razorpay credentials configured) — proves it never trusts an unsigned payload', async () => {
      const res = await request(app)
        .post('/api/v1/payments/webhook/razorpay')
        .send({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_x', order_id: 'order_x' } } } });
      expect(res.status).toBe(401);
    });

    it('a request claiming a signature header is still rejected (no secret exists to validate it against)', async () => {
      const res = await request(app)
        .post('/api/v1/payments/webhook/razorpay')
        .set('X-Razorpay-Signature', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa')
        .send({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_x', order_id: 'order_x' } } } });
      expect(res.status).toBe(401);
    });
  });

  // ===========================================================================
  // (2) SIGNATURE/CRYPTO UNIT TESTS — no network calls, no app singleton;
  // instantiates RazorpayPaymentGateway directly with fake TEST-ONLY secrets
  // to prove the HMAC verification algorithm itself is correct.
  // ===========================================================================

  describe('Crypto unit tests: RazorpayPaymentGateway signature verification', () => {
    const gateway = new RazorpayPaymentGateway('rzp_test_fake_key_id', 'fake_test_key_secret_never_real', 'fake_test_webhook_secret_never_real');

    it('accepts a correctly-computed payment signature', () => {
      const orderId = 'order_ABC123';
      const paymentId = 'pay_XYZ789';
      const signature = crypto.createHmac('sha256', 'fake_test_key_secret_never_real').update(`${orderId}|${paymentId}`).digest('hex');
      expect(gateway.verifyPaymentSignature(orderId, paymentId, signature)).toBe(true);
    });

    it('rejects a tampered payment signature', () => {
      const orderId = 'order_ABC123';
      const paymentId = 'pay_XYZ789';
      const validSig = crypto.createHmac('sha256', 'fake_test_key_secret_never_real').update(`${orderId}|${paymentId}`).digest('hex');
      const tampered = validSig.slice(0, -2) + (validSig.slice(-2) === '00' ? '11' : '00');
      expect(gateway.verifyPaymentSignature(orderId, paymentId, tampered)).toBe(false);
    });

    it('rejects a signature computed with the WRONG secret', () => {
      const orderId = 'order_ABC123';
      const paymentId = 'pay_XYZ789';
      const wrongSecretSig = crypto.createHmac('sha256', 'a-completely-different-secret').update(`${orderId}|${paymentId}`).digest('hex');
      expect(gateway.verifyPaymentSignature(orderId, paymentId, wrongSecretSig)).toBe(false);
    });

    it('rejects a non-hex garbage signature without throwing', () => {
      expect(gateway.verifyPaymentSignature('order_ABC123', 'pay_XYZ789', 'not-valid-hex-at-all!!')).toBe(false);
    });

    it('accepts a correctly-computed webhook signature over the exact raw body', () => {
      const rawBody = Buffer.from(JSON.stringify({ event: 'payment.captured' }));
      const signature = crypto.createHmac('sha256', 'fake_test_webhook_secret_never_real').update(rawBody).digest('hex');
      expect(gateway.verifyWebhookSignature(rawBody, signature)).toBe(true);
    });

    it('rejects a webhook signature computed over a DIFFERENT body (proves it verifies the exact bytes, not a re-serialized copy)', () => {
      const rawBody = Buffer.from(JSON.stringify({ event: 'payment.captured' }));
      const differentBody = Buffer.from(JSON.stringify({ event: 'payment.captured', tampered: true }));
      const signature = crypto.createHmac('sha256', 'fake_test_webhook_secret_never_real').update(differentBody).digest('hex');
      expect(gateway.verifyWebhookSignature(rawBody, signature)).toBe(false);
    });

    it('rejects a missing webhook signature header', () => {
      const rawBody = Buffer.from(JSON.stringify({ event: 'payment.captured' }));
      expect(gateway.verifyWebhookSignature(rawBody, undefined)).toBe(false);
    });
  });

  // ===========================================================================
  // (3) REAL RAZORPAY SANDBOX TESTS — NONE. No real Razorpay test/sandbox
  // account or credentials were available while building this checkpoint.
  // RazorpayPaymentGateway.createOrder()'s actual HTTP call to Razorpay's
  // `orders.create` API is therefore UNVERIFIED against the real provider —
  // documented explicitly in the checkpoint report as a remaining risk, not
  // silently assumed to work. Everything above this section tests real
  // local Supabase state and real (test-secret) HMAC cryptography, never a
  // mocked database and never a fabricated "Razorpay said yes".
  // ===========================================================================
});
