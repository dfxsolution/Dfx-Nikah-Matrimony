import { SupabaseClient } from '@supabase/supabase-js';

/**
 * ALL access in this repository uses the service-role client, deliberately
 * and uniformly — unlike every other repository in this codebase.
 *
 * Why: `transactions` (migration 20260812000700) has NO member-scoped SELECT
 * policy at all — only "Admins view transactions" (SELECT) and "Service role
 * manages transactions" (ALL). A member cannot read even their OWN
 * transaction row through their own RLS-scoped client; this was a deliberate
 * 3B decision ("financial records are never member-readable directly") that
 * this module must respect, not work around. Ownership is therefore enforced
 * entirely in application code (payment.service.ts compares
 * `row.user_id === callerId`, always derived from the verified JWT) rather
 * than by RLS for this one table. This is the same "service-role narrowly
 * scoped + explicit re-check" pattern already used for 4G's subscription
 * cancellation and 4H's member-status change — just applied to every
 * operation here because RLS structurally cannot help at all on this table.
 */

export interface TransactionRow {
  id: string;
  user_id: string;
  subscription_id: string | null;
  amount: number;
  currency: string;
  payment_gateway: string;
  gateway_order_id: string | null;
  gateway_payment_id: string | null;
  gateway_transaction_id: string | null;
  status: string;
  error_message: string | null;
  description: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  completed_at: string | null;
}

export async function insertPendingTransaction(
  serviceClient: SupabaseClient,
  fields: {
    user_id: string;
    amount: number;
    currency: string;
    payment_gateway: string;
    description: string;
    metadata: Record<string, unknown>;
  },
): Promise<TransactionRow> {
  const { data, error } = await serviceClient
    .from('transactions')
    .insert({ ...fields, status: 'PENDING' })
    .select('*')
    .single();
  if (error) throw error;
  return data as TransactionRow;
}

export async function attachGatewayOrderId(serviceClient: SupabaseClient, transactionId: string, gatewayOrderId: string): Promise<void> {
  const { error } = await serviceClient.from('transactions').update({ gateway_order_id: gatewayOrderId }).eq('id', transactionId);
  if (error) throw error;
}

export async function findByGatewayOrderId(serviceClient: SupabaseClient, gatewayOrderId: string): Promise<TransactionRow | null> {
  const { data, error } = await serviceClient.from('transactions').select('*').eq('gateway_order_id', gatewayOrderId).maybeSingle();
  if (error) throw error;
  return data as TransactionRow | null;
}

export async function findById(serviceClient: SupabaseClient, id: string): Promise<TransactionRow | null> {
  const { data, error } = await serviceClient.from('transactions').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as TransactionRow | null;
}

/** Optimistic guard: only a still-PENDING row can be marked FAILED — never overwrites an already-SUCCESS row if a late/out-of-order failure signal arrives. */
export async function markTransactionFailed(serviceClient: SupabaseClient, id: string, errorMessage: string): Promise<TransactionRow | null> {
  const { data, error } = await serviceClient
    .from('transactions')
    .update({ status: 'FAILED', error_message: errorMessage })
    .eq('id', id)
    .eq('status', 'PENDING')
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data as TransactionRow | null;
}

export interface ActivationResult {
  transaction_id: string;
  subscription_id: string;
  already_processed: boolean;
}

/**
 * Calls the atomic SQL function (migration 20260813002000) — this is the
 * ONLY path anywhere in the codebase that both writes a transaction to
 * SUCCESS and creates a subscription row. See the migration for why this is
 * a plpgsql function (true atomicity + row-lock-based idempotency) rather
 * than two separate application-level writes.
 */
export async function activateSubscriptionFromPayment(
  serviceClient: SupabaseClient,
  transactionId: string,
  gatewayPaymentId: string,
): Promise<ActivationResult> {
  const { data, error } = await serviceClient
    .rpc('activate_subscription_from_payment', { p_transaction_id: transactionId, p_gateway_payment_id: gatewayPaymentId })
    .single();
  if (error) throw error;
  return data as ActivationResult;
}

