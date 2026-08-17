'use client';

import React from 'react';
import { useSubscriptionStore } from '@/features/subscription/store/useSubscriptionStore';
import { SubscriptionGuardManager } from '@/lib/permissions/subscriptionGuard';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Crown, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function PremiumUpgradeModal() {
  const router = useRouter();
  const { activeRestrictedCapability, closeUpgradeModal } = useSubscriptionStore();

  if (!activeRestrictedCapability) return null;

  const details = SubscriptionGuardManager.getCapabilityDetails(activeRestrictedCapability);

  const handleUpgradeNow = () => {
    // Real activation only happens via the real Razorpay checkout flow on
    // /premium (PAY.001 → Checkout → PAY.002) — never locally here (Stage 12).
    closeUpgradeModal();
    router.push('/premium');
  };

  return (
    <Dialog open={!!activeRestrictedCapability} onOpenChange={() => closeUpgradeModal()}>
      <DialogContent className="max-w-md rounded-[32px] p-6 bg-white border border-amber-500/20 shadow-2xl">
        <DialogHeader className="text-center space-y-3">
          <div className="mx-auto h-14 w-14 rounded-full bg-gradient-to-tr from-amber-500/20 via-amber-400/20 to-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-500/30 shadow-xs">
            <Crown className="h-7 w-7 text-amber-500 fill-amber-500/20" />
          </div>
          
          <div className="space-y-1">
            <span className="inline-block px-3 py-0.5 rounded-full bg-amber-500/10 text-amber-700 text-[10px] font-extrabold uppercase tracking-widest border border-amber-500/20">
              {details.badgeText}
            </span>
            <DialogTitle className="font-heading font-black text-2xl text-foreground">
              {details.title}
            </DialogTitle>
          </div>

          <DialogDescription className="text-xs text-muted-foreground leading-relaxed px-2">
            {details.description}
          </DialogDescription>
        </DialogHeader>

        {/* Feature Highlights */}
        <div className="bg-[#FCF9F7] p-4 rounded-2xl border border-amber-500/15 space-y-2.5 my-2">
          <div className="text-[11px] font-bold text-foreground uppercase tracking-wider mb-1">
            Gold Member Privileges:
          </div>
          <ul className="space-y-2 text-xs">
            <li className="flex items-center gap-2 text-foreground font-medium">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 stroke-[3px]" />
              <span>Unlimited Direct Messaging & Match Access</span>
            </li>
            <li className="flex items-center gap-2 text-foreground font-medium">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 stroke-[3px]" />
              <span>Full Profile & Deen Compatibility Breakdown</span>
            </li>
            <li className="flex items-center gap-2 text-foreground font-medium">
              <Check className="h-4 w-4 text-emerald-600 shrink-0 stroke-[3px]" />
              <span>Stealth Privacy & Priority ID Verification</span>
            </li>
          </ul>
        </div>

        <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2 w-full">
          <Button 
            variant="outline" 
            onClick={closeUpgradeModal} 
            className="w-full rounded-full text-xs font-bold h-11 border-border/60"
          >
            Maybe Later
          </Button>
          <Button 
            onClick={handleUpgradeNow} 
            className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:opacity-95 text-black font-extrabold text-xs rounded-full h-11 shadow-md gap-1.5"
          >
            <Sparkles className="h-4 w-4 fill-current shrink-0" />
            View Upgrade Options
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
