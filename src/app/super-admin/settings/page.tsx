'use client';

import React, { useState } from 'react';
import { Cog, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSuperAdminBusinessSettings, useUpdateBusinessSettings } from '@/features/super-admin/hooks/useSuperAdminQueries';
import { BusinessSettings } from '@/features/super-admin/api/superAdminApi';

/**
 * Real SUP.005 (Stage 13B). The old page only had a decorative "System
 * Maintenance Mode" toggle — `maintenanceMode` has no field anywhere in
 * `BusinessSettingsResponse`/`updateBusinessSettingsSchema`, so per your
 * instruction it's kept visible but marked unavailable/deferred rather than
 * faking persistence for it. Real fields below are all backend-supported.
 */
function toFormState(data: BusinessSettings) {
  return {
    businessName: data.businessName ?? '',
    supportEmail: data.supportEmail ?? '',
    supportPhone: data.supportPhone ?? '',
    officeAddress: data.officeAddress ?? '',
    primaryColor: data.primaryColor ?? '',
    secondaryColor: data.secondaryColor ?? '',
    seoTitle: data.seoTitle ?? '',
    seoDescription: data.seoDescription ?? '',
  };
}

type FormState = ReturnType<typeof toFormState>;

/** Mounted only once `data` has loaded — lazy-initializes from it, no effect/sync needed. */
function BusinessSettingsForm({ initial }: { initial: BusinessSettings }) {
  const updateSettings = useUpdateBusinessSettings();
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [saved, setSaved] = useState(false);

  const handleField = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSave = async () => {
    setSaved(false);
    await updateSettings.mutateAsync(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 max-w-2xl text-xs shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Business Identity</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="font-semibold text-slate-700 dark:text-slate-300">Business Name</label>
          <Input value={form.businessName} onChange={handleField('businessName')} />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-700 dark:text-slate-300">Support Email</label>
          <Input value={form.supportEmail} onChange={handleField('supportEmail')} type="email" />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-700 dark:text-slate-300">Support Phone</label>
          <Input value={form.supportPhone} onChange={handleField('supportPhone')} />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-700 dark:text-slate-300">Office Address</label>
          <Input value={form.officeAddress} onChange={handleField('officeAddress')} />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-700 dark:text-slate-300">Primary Color</label>
          <Input value={form.primaryColor} onChange={handleField('primaryColor')} placeholder="#RRGGBB" />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-700 dark:text-slate-300">Secondary Color</label>
          <Input value={form.secondaryColor} onChange={handleField('secondaryColor')} placeholder="#RRGGBB" />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-700 dark:text-slate-300">SEO Title</label>
          <Input value={form.seoTitle} onChange={handleField('seoTitle')} />
        </div>
        <div className="space-y-1">
          <label className="font-semibold text-slate-700 dark:text-slate-300">SEO Description</label>
          <Input value={form.seoDescription} onChange={handleField('seoDescription')} />
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button size="sm" onClick={handleSave} disabled={updateSettings.isPending} className="bg-amber-600 hover:bg-amber-500 text-white text-xs">
          {updateSettings.isPending ? <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
          Save Settings
        </Button>
        {saved && <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Saved</span>}
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading mb-2">System Mode</h2>
        <div className="p-3.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between opacity-60">
          <div>
            <span className="font-semibold text-slate-900 dark:text-slate-200">System Maintenance Mode</span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Not supported by the current backend contract — deferred, no persistence exists for this field.
            </p>
          </div>
          <Button size="sm" variant="outline" disabled className="border-slate-200 dark:border-slate-800 text-xs text-slate-400">
            Unavailable
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function SuperAdminSettingsPage() {
  const { data, isLoading } = useSuperAdminBusinessSettings();

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Cog className="h-5 w-5 text-amber-500" /> Business Settings
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Real, persisted business/platform settings (GET/PATCH /super-admin/settings/business).
          </p>
        </div>
      </div>

      {isLoading || !data ? (
        <div className="flex items-center justify-center py-10 text-slate-400 gap-2 text-xs">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading settings…
        </div>
      ) : (
        <BusinessSettingsForm initial={data} />
      )}
    </div>
  );
}
