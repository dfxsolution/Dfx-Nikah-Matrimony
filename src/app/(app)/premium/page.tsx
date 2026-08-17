'use client';

import React, { useState } from 'react';
import { SectionHeader } from '@/components/shared/NikahComponentSystem';
import {
  Check,
  Star,
  Sparkles,
  CheckCircle2,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useSubscriptionPlans, useSubscriptionMe } from '@/features/subscription/hooks/useSubscriptionQueries';
import { useCreatePaymentIntent, useConfirmPayment } from '@/features/payments/hooks/usePaymentMutations';
import { openRazorpayCheckout } from '@/features/payments/utils/razorpayCheckout';
import { ApiRequestError } from '@/lib/api/httpClient';
import { SubscriptionPlan, BillingCycle } from '@/features/subscription/api/subscriptionApi';

/** GET /subscriptions/plans (SUB.001) now returns priceQuarterly too (Stage 12B) — all three cycles are real, API-sourced values. */
const CYCLES: { value: BillingCycle; label: string; suffix: string }[] = [
  { value: 'MONTHLY', label: 'Monthly', suffix: '/mo' },
  { value: 'QUARTERLY', label: 'Quarterly', suffix: '/qtr' },
  { value: 'YEARLY', label: 'Yearly', suffix: '/yr' },
];

/** Same entitlement rule as the backend's isEntitled() — UI display only, never the security decision (that's always server-side). */
function isEntitled(status: string | undefined, expiryDate: string | null | undefined): boolean {
  if (!status) return false;
  const notExpired = !expiryDate || new Date(expiryDate) >= new Date();
  if (status === 'ACTIVE') return notExpired;
  if (status === 'CANCELLED') return !!expiryDate && notExpired;
  return false;
}

function formatPrice(amount: number | null): string {
  if (amount === null || amount === 0) return 'Free';
  return `₹${amount.toLocaleString('en-IN')}`;
}

/** Reads the price for the selected cycle straight from the API response — never computed/hardcoded client-side. */
function priceForCycle(plan: SubscriptionPlan, cycle: BillingCycle): number | null {
  if (cycle === 'YEARLY') return plan.priceYearly;
  if (cycle === 'QUARTERLY') return plan.priceQuarterly;
  return plan.priceMonthly;
}

/** Feature copy is presentational only — real gating comes from `plan.features`/flags returned by the API, not hardcoded per-plan lists. */
function planDescription(name: string): string {
  if (name === 'FREE') return 'A dignified starting point to explore verified Muslim singles.';
  if (name === 'PLATINUM') return 'Everything in Gold, plus profile boost and priority support.';
  return 'Unlock complete premium matchmaking & direct messaging.';
}

type CheckoutState = 'idle' | 'creating' | 'gateway-unavailable' | 'confirming' | 'cancelled' | 'error';

export default function PremiumPage() {
  const { data: plans, isLoading: plansLoading } = useSubscriptionPlans();
  const { data: subscription, refetch: refetchSubscription } = useSubscriptionMe();
  const createIntent = useCreatePaymentIntent();
  const confirmPayment = useConfirmPayment();

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('MONTHLY');
  const [checkoutState, setCheckoutState] = useState<CheckoutState>('idle');
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);

  const activePlanId = subscription && isEntitled(subscription.status, subscription.expiryDate) ? subscription.planId : null;

  const handleUpgradeClick = (plan: SubscriptionPlan) => {
    setCheckoutState('idle');
    setCheckoutMessage(null);
    setSelectedPlan(plan);
  };

  const confirmSubscription = async () => {
    if (!selectedPlan) return;
    setCheckoutState('creating');
    setCheckoutMessage(null);

    try {
      const intent = await createIntent.mutateAsync({ planId: selectedPlan.id, billingCycle });

      await openRazorpayCheckout({
        orderId: intent.orderId,
        keyId: intent.keyId,
        amount: intent.amount,
        currency: intent.currency,
        planName: selectedPlan.name,
        onSuccess: async (result) => {
          setCheckoutState('confirming');
          try {
            await confirmPayment.mutateAsync(result);
            await refetchSubscription();
            setCheckoutState('idle');
            setSelectedPlan(null);
          } catch {
            setCheckoutState('error');
            setCheckoutMessage('Payment could not be confirmed. If any amount was deducted, contact support before retrying.');
          }
        },
        onDismiss: () => {
          setCheckoutState('cancelled');
          setCheckoutMessage('Checkout was cancelled. No payment was made.');
        },
      });
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 503) {
        setCheckoutState('gateway-unavailable');
        setCheckoutMessage('Payments are temporarily unavailable. Please try again later.');
      } else {
        setCheckoutState('error');
        setCheckoutMessage(err instanceof Error ? err.message : 'Something went wrong starting checkout.');
      }
    }
  };

  // GET /subscriptions/plans only ever returns active plans server-side — no client-side isActive filter exists on this response.
  const paidPlans = plans ?? [];

  return (
    <div className="space-y-4 pb-8 w-full max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <SectionHeader
            badge="Matrimonial Membership"
            title="DFX Premium"
            description="Accelerate your marriage search with luxury features designed for intentional Muslim connections."
          />
        </div>

        {activePlanId && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 shrink-0">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Active Membership</span>
          </div>
        )}
      </div>

      {plansLoading && (
        <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading plans…
        </div>
      )}

      {/* Billing cycle toggle — prices always read from the API response for the selected cycle, never computed here. */}
      {!plansLoading && (
        <div className="flex justify-center">
          <div className="inline-flex bg-muted/40 rounded-full p-1 border border-border/30">
            {CYCLES.map((c) => (
              <button
                key={c.value}
                onClick={() => setBillingCycle(c.value)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  billingCycle === c.value ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Plans layout — responsive grid, grows naturally as plans are added */}
      {!plansLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
          {paidPlans.map((plan) => {
            const isFree = plan.name === 'FREE';
            const isCurrent = activePlanId === plan.id || (isFree && !activePlanId);
            const isPopular = plan.name === 'GOLD';

            return (
              <Card
                key={plan.id}
                className={`bg-white rounded-[32px] overflow-hidden flex flex-col justify-between transition-all duration-300 relative ${
                  isPopular
                    ? 'border-2 border-primary shadow-xl ring-4 ring-primary/5'
                    : 'border border-border/40 shadow-xs hover:shadow-md'
                }`}
              >
                {isPopular ? (
                  <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-black py-2 px-4 text-center font-extrabold text-[11px] uppercase tracking-widest flex items-center justify-center gap-1.5 shadow-xs">
                    <Star className="h-3.5 w-3.5 fill-current" /> Most Popular
                  </div>
                ) : (
                  <div className="bg-muted/30 py-2 px-4 text-center font-bold text-[11px] uppercase tracking-widest text-muted-foreground border-b border-border/20">
                    {isFree ? 'Standard Tier' : 'Elite Tier'}
                  </div>
                )}

                <CardContent className="p-5 sm:p-6 space-y-4 flex-1">
                  <div className="space-y-1">
                    <h3 className="font-heading text-2xl font-black text-foreground">
                      {plan.name === 'FREE' ? 'Essential' : plan.name === 'PLATINUM' ? 'Platinum Member' : 'Gold Member'}
                    </h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">{planDescription(plan.name)}</p>
                  </div>

                  <div className="flex items-baseline border-b border-border/20 pb-4">
                    <span className="text-4xl sm:text-5xl font-black font-heading text-foreground">
                      {formatPrice(priceForCycle(plan, billingCycle))}
                    </span>
                    {!isFree && (
                      <span className="text-muted-foreground text-xs font-semibold ml-2">
                        {billingCycle === 'YEARLY' ? 'per year' : billingCycle === 'QUARTERLY' ? 'per quarter' : 'per month'}
                      </span>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <span className="text-[11px] font-bold text-foreground uppercase tracking-wider block">Included Capabilities:</span>
                    <ul className="space-y-2.5">
                      {(plan.features ?? []).map((feat, fidx) => (
                        <li key={fidx} className="flex items-center gap-2.5 text-xs leading-normal">
                          <div className="h-4.5 w-4.5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 shrink-0">
                            <Check className="h-3 w-3 stroke-[3px]" />
                          </div>
                          <span className="text-foreground font-semibold">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>

                <div className="px-5 py-4 sm:px-6 bg-[#FCF9F7] border-t border-border/30">
                  <Button
                    onClick={() => handleUpgradeClick(plan)}
                    disabled={isFree || isCurrent}
                    className={`w-full rounded-full text-xs font-bold h-10 transition-all ${
                      isPopular
                        ? 'bg-gradient-to-r from-amber-500 to-amber-400 hover:opacity-95 text-black shadow-md hover:scale-101'
                        : 'bg-white border-border/60 hover:bg-muted text-foreground'
                    }`}
                  >
                    {isCurrent ? `Current Plan (${plan.name})` : isFree ? 'Current Plan (Free)' : `Upgrade to ${plan.name}`}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Subscription Confirmation Dialog */}
      <Dialog open={!!selectedPlan} onOpenChange={(open) => !open && checkoutState !== 'creating' && checkoutState !== 'confirming' && setSelectedPlan(null)}>
        <DialogContent className="max-w-md rounded-[32px] p-6 bg-white">
          <DialogHeader className="text-center space-y-3">
            <div className="mx-auto h-14 w-14 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Sparkles className="h-7 w-7 fill-current" />
            </div>
            <DialogTitle className="font-heading font-black text-2xl text-foreground">
              Confirm {selectedPlan?.name} Membership
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              You will be redirected to Razorpay Checkout to complete this payment securely.
            </DialogDescription>
          </DialogHeader>

          <div className="bg-[#FCF9F7] p-4 rounded-2xl border border-amber-500/10 space-y-2 text-xs my-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-foreground">Plan</span>
              <span className="font-extrabold text-amber-600">
                {selectedPlan?.name} ({formatPrice(selectedPlan ? priceForCycle(selectedPlan, billingCycle) : null)}
                {CYCLES.find((c) => c.value === billingCycle)?.suffix})
              </span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Cancellation</span>
              <span>Cancel Anytime in Settings</span>
            </div>
          </div>

          {checkoutMessage && (
            <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-800 text-xs rounded-xl p-3 mb-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{checkoutMessage}</span>
            </div>
          )}

          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2.5 w-full">
            <Button
              variant="outline"
              onClick={() => setSelectedPlan(null)}
              disabled={checkoutState === 'creating' || checkoutState === 'confirming'}
              className="w-full rounded-full text-xs font-bold h-11 border-border/60"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmSubscription}
              disabled={checkoutState === 'creating' || checkoutState === 'confirming'}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-400 text-black font-bold text-xs rounded-full h-11 shadow-md gap-2"
            >
              {(checkoutState === 'creating' || checkoutState === 'confirming') && <Loader2 className="h-4 w-4 animate-spin" />}
              {checkoutState === 'creating' ? 'Starting checkout…' : checkoutState === 'confirming' ? 'Confirming…' : 'Confirm & Subscribe'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
