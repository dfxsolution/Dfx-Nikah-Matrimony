import { getServiceRoleClient, getUserClient } from '../../config/supabase';
import { AppError, AuthenticationError, ConflictError, NotFoundError, ValidationError } from '../../errors/AppError';
import * as subsRepo from '../../repositories/subscription.repository';
import * as paymentRepo from '../../repositories/payment.repository';
import { isEntitled, pickAmountForCycle } from '../subscription/subscription.mapper';
import { paymentGateway } from '../subscription/subscription.provider';
import * as notifications from '../notifications/notification.service';
import { ActivationResult, TransactionRow } from '../../repositories/payment.repository';
import { CreatePaymentIntentResponse, ConfirmPaymentResponse } from './payment.types';
import { ConfirmPaymentInput, CreateIntentInput } from './payment.validation';

/**
 * Authoritative currency (Stage 11 — approved business decision: DFX Nikah
 * is India-only, canonical currency is INR). Previously USD (Checkpoint 4I
 * placeholder, flagged there as ambiguous/unresolved — see Stage 9/10 audit
 * reports). A client-supplied `currency` is accepted for request-shape
 * compatibility but is NEVER used to decide the actual charge.
 */
const AUTHORITATIVE_CURRENCY = 'INR';

/**
 * PAY.001 — Create Payment Intent. Never trusts a client-supplied amount or
 * currency (see AUTHORITATIVE_CURRENCY above); the amount is always read
 * from subscription_plans for the requested plan+billingCycle.
 */
export async function createPaymentIntent(accessToken: string, userId: string, input: CreateIntentInput): Promise<CreatePaymentIntentResponse> {
  const client = getUserClient(accessToken);

  const plan = await subsRepo.findPlanById(client, input.planId);
  if (!plan || !plan.is_active) {
    throw new NotFoundError('Plan not found');
  }
  if (plan.name === 'FREE') {
    throw new ValidationError('Cannot pay for the FREE plan');
  }

  // Fixes the risk flagged in 4G's own report: prevent starting a second
  // paid order while already entitled. The partial unique index
  // (subscriptions_one_active_per_user) is the DB-level backstop against
  // the same thing under a true race; this is just the friendly early check.
  const existing = await subsRepo.findLatestOwnSubscription(client, userId);
  if (existing && isEntitled(existing)) {
    throw new ConflictError('You already have an active subscription');
  }

  const amount = pickAmountForCycle(plan, input.billingCycle);
  if (amount === null || amount === undefined) {
    throw new ValidationError(`This plan has no price configured for ${input.billingCycle}`);
  }

  const serviceClient = getServiceRoleClient();

  // The durable order/payment-intent record. Created PENDING before the
  // gateway call — Order created ≠ Payment successful ≠ Subscription
  // active are three distinct states/timings, exactly per the approved flow.
  const pendingTxn = await paymentRepo.insertPendingTransaction(serviceClient, {
    user_id: userId,
    amount,
    currency: AUTHORITATIVE_CURRENCY,
    payment_gateway: 'RAZORPAY',
    description: `${plan.name} (${input.billingCycle})`,
    metadata: { planId: plan.id, billingCycle: input.billingCycle },
  });

  const order = await paymentGateway.createOrder({ amount, currency: AUTHORITATIVE_CURRENCY, receipt: pendingTxn.id });
  if (!order.available) {
    await paymentRepo.markTransactionFailed(serviceClient, pendingTxn.id, 'PAYMENT_GATEWAY_NOT_CONFIGURED');
    throw new AppError(
      'Payment processing is not yet available. No Razorpay sandbox credentials are configured in this environment.',
      503,
      'PAYMENT_GATEWAY_NOT_CONFIGURED',
    );
  }

  await paymentRepo.attachGatewayOrderId(serviceClient, pendingTxn.id, order.orderId!);

  return {
    // Razorpay has no separate "client secret" concept — mapped to orderId, documented in payment.types.ts.
    clientSecret: order.orderId!,
    orderId: order.orderId!,
    amount: order.amount!,
    currency: order.currency!,
    keyId: order.keyId!,
  };
}

/**
 * Shared activation step — called from BOTH PAY.002 (confirm) and the
 * webhook handler, after each has independently verified a valid Razorpay
 * signature. Idempotent by construction via the DB function's row lock +
 * already-SUCCESS short-circuit (see migration 20260813002000) — whichever
 * path arrives first wins; the other is a safe no-op, and only the winner
 * triggers the notification.
 */
// Exported (not just internal) specifically so tests can exercise
// atomicity/idempotency/notification-on-real-activation directly against a
// fixtured PENDING transaction — a DIFFERENT concern from "is the signature
// verification algorithm correct", which is tested separately against
// RazorpayPaymentGateway in isolation (see payment.test.ts). Every real
// caller (confirmPayment, handleRazorpayWebhookEvent) still only reaches
// this AFTER its own independent signature check passes.
export async function activateFromVerifiedPayment(txn: TransactionRow, gatewayPaymentId: string): Promise<ActivationResult> {
  let result: ActivationResult;
  try {
    result = await paymentRepo.activateSubscriptionFromPayment(getServiceRoleClient(), txn.id, gatewayPaymentId);
  } catch (err) {
    // The partial unique index (subscriptions_one_active_per_user) is the
    // true backstop against two DIFFERENT transactions for the same user
    // both racing to activate (e.g. two payment intents somehow both paid).
    // Translated to a clean conflict rather than a raw 500 — same class of
    // fix as every other UNIQUE-constraint race in this codebase (Interests
    // 4C, Verification 4F, Messaging 4D).
    const pgError = err as { code?: string };
    if (pgError?.code === '23505') {
      throw new ConflictError('This user already has an active subscription — this payment was captured but could not be activated automatically and needs manual reconciliation.');
    }
    throw err;
  }

  if (!result.already_processed) {
    const planId = (txn.metadata as { planId?: string } | null)?.planId;
    let planName = 'your';
    if (planId) {
      const plan = await subsRepo.findPlanById(getServiceRoleClient(), planId);
      if (plan) planName = plan.name;
    }
    await notifications.emitPaymentSuccess(txn.user_id, planName);
  }

  return result;
}

/**
 * PAY.002 — Confirm Payment. Extended beyond the literal docs to require a
 * `signature` (see payment.validation.ts) — without it there is nothing to
 * cryptographically verify, and `paymentSuccess`-by-assertion is exactly
 * what this checkpoint's instructions prohibit.
 */
export async function confirmPayment(userId: string, input: ConfirmPaymentInput): Promise<ConfirmPaymentResponse> {
  const serviceClient = getServiceRoleClient();

  // transactions has no member-SELECT RLS policy at all (see
  // payment.repository.ts header) — this read is service-role by necessity,
  // not convenience. Ownership is enforced explicitly below.
  const txn = await paymentRepo.findByGatewayOrderId(serviceClient, input.orderId);
  if (!txn || txn.user_id !== userId) {
    throw new NotFoundError('Payment not found');
  }

  if (txn.status === 'SUCCESS') {
    // Idempotent: already processed (e.g. the webhook won the race). Not an error.
    return { success: true, transactionId: txn.id };
  }
  if (txn.status !== 'PENDING') {
    throw new ConflictError(`This payment cannot be confirmed (current status: ${txn.status})`);
  }

  const validSignature = paymentGateway.verifyPaymentSignature(input.orderId, input.paymentId, input.signature);
  if (!validSignature) {
    await paymentRepo.markTransactionFailed(serviceClient, txn.id, 'INVALID_SIGNATURE');
    throw new AuthenticationError('Payment verification failed');
  }

  const result = await activateFromVerifiedPayment(txn, input.paymentId);
  return { success: true, transactionId: result.transaction_id };
}

/**
 * Razorpay webhook (instruction #8/#19) — signature already verified by
 * verifyRazorpayWebhook middleware before this is called; this function
 * never re-trusts anything from an unsigned source. Idempotent: a duplicate
 * webhook delivery for an already-SUCCESS transaction is a safe no-op (the
 * DB function handles this), and an unrecognized/irrelevant event or an
 * order this system never created is acknowledged quietly, never a 500 —
 * exactly what a well-behaved webhook consumer should do (prevents Razorpay
 * retry storms without ever silently accepting an unverified claim).
 */
export async function handleRazorpayWebhookEvent(payload: { event?: string; payload?: { payment?: { entity?: Record<string, unknown> } } }): Promise<void> {
  const entity = payload?.payload?.payment?.entity;
  if (!entity) return;

  const orderId = entity.order_id as string | undefined;
  const paymentId = entity.id as string | undefined;
  if (!orderId || !paymentId) return;

  const serviceClient = getServiceRoleClient();
  const txn = await paymentRepo.findByGatewayOrderId(serviceClient, orderId);
  if (!txn) return; // an order this system never created — nothing to activate, not an error

  if (payload.event === 'payment.captured') {
    if (txn.status === 'SUCCESS' || txn.status === 'PENDING') {
      await activateFromVerifiedPayment(txn, paymentId);
    }
  } else if (payload.event === 'payment.failed') {
    await paymentRepo.markTransactionFailed(serviceClient, txn.id, 'PAYMENT_FAILED');
  }
  // Other event types: intentionally ignored, not an error.
}
