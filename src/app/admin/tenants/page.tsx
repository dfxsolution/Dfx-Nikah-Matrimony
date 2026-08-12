'use client';

import React from 'react';
import { useTenantStore } from '@/stores/tenant.store';
import { Building, Plus, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminTenantsPage() {
  const tenants = useTenantStore((state) => state.tenants);
  const activeTenant = useTenantStore((state) => state.activeTenant);
  const setActiveTenant = useTenantStore((state) => state.setActiveTenant);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Building className="h-5 w-5 text-emerald-400" /> Multi-Tenant & Franchise Control
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage Multiple matimonal brands in one codebase with strict Tenant Data Isolation.
          </p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs">
          <Plus className="h-3.5 w-3.5 mr-1" /> Create New Tenant
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tenants.map((t) => (
          <div
            key={t.id}
            className={`p-5 rounded-xl border transition-all ${
              t.id === activeTenant.id
                ? 'bg-slate-950 border-emerald-500/50 shadow-lg shadow-emerald-950/40'
                : 'bg-slate-950 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white font-heading">{t.name}</h2>
                <p className="text-[11px] text-teal-400 font-mono">Domain: {t.domain}</p>
              </div>
              {t.id === activeTenant.id ? (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> ACTIVE TENANT
                </span>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setActiveTenant(t.id)} className="text-xs border-slate-700">
                  Switch Context
                </Button>
              )}
            </div>

            <div className="mt-4 text-xs space-y-1 text-slate-400 font-mono">
              <p>Primary Country: {t.primaryCountry}</p>
              <p>Currencies: {t.supportedCurrencies.join(', ')}</p>
              <p>Wali Mandatory: {t.regionalPolicy.mandatoryWali ? 'YES' : 'NO'}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
