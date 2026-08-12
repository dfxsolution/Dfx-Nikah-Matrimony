'use client';

import React from 'react';
import { Check, ShieldCheck, Award } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TrustBadgeProps {
  level: 1 | 2 | 3 | 4;
  className?: string;
}

export function TrustBadge({ level, className }: TrustBadgeProps) {
  const badgeConfig = {
    1: {
      label: 'Email & Phone Verified',
      style: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/25',
      icon: Check,
    },
    2: {
      label: 'Photo Verified',
      style: 'bg-teal-500/10 text-teal-600 border border-teal-500/25',
      icon: ShieldCheck,
    },
    3: {
      label: 'Identity Verified',
      style: 'bg-blue-500/10 text-blue-600 border border-blue-500/25',
      icon: ShieldCheck,
    },
    4: {
      label: 'DFX Premium Verified',
      style: 'bg-amber-500/10 text-amber-700 border border-amber-500/25',
      icon: Award,
    },
  };

  const current = badgeConfig[level] || badgeConfig[1];
  const Icon = current.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase',
        current.style,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{current.label}</span>
    </span>
  );
}
