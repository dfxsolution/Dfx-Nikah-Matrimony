'use client';

import React from 'react';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { useSuperAdminPermissions } from '@/features/super-admin/hooks/useSuperAdminQueries';

/**
 * Real SUP.003 (`GET /super-admin/permissions`) — READ-ONLY, matches the
 * backend exactly. No PATCH exists (deliberate — RBAC stays scope-only,
 * MEMBER/ADMIN/SUPER_ADMIN); no granular per-role permission editor is built
 * here, per your explicit instruction.
 */
export default function SuperAdminPermissionsPage() {
  const { data, isLoading } = useSuperAdminPermissions();

  return (
    <div className="space-y-6 font-sans">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-amber-500" /> Platform Permission Matrix
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Read-only. Authorization is RBAC-scope-only — there is no granular per-role permission system to edit.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-10 text-slate-400 gap-2 text-xs">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading permission matrix…
        </div>
      ) : (
        <div className="space-y-3">
          {data?.scopes.map((s) => (
            <div key={s.scope} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 font-bold">
                {s.scope}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{s.description}</p>
            </div>
          ))}
          {data?.note && (
            <p className="text-[11px] text-slate-400 italic pt-2">{data.note}</p>
          )}
        </div>
      )}
    </div>
  );
}
