'use client';

import React, { useState } from 'react';
import { SlidersHorizontal, Check, Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useSuperAdminFeatureFlags, useUpdateFeatureFlag } from '@/features/super-admin/hooks/useSuperAdminQueries';

/**
 * Real SUP.004 (Stage 13B). The old mock invented a `category` grouping
 * field not present in the backend's `FeatureFlagResponse` — dropped rather
 * than fabricated. PATCH upserts by key, so a not-yet-existing flag can be
 * created here (no separate create endpoint exists — this IS the create
 * path per the frozen contract).
 */
export default function SuperAdminFeatureFlagsPage() {
  const { data: flags, isLoading } = useSuperAdminFeatureFlags();
  const updateFlag = useUpdateFeatureFlag();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const toggleFlag = (key: string, current: boolean, description: string | null) => {
    updateFlag.mutate({ flag: key, isEnabled: !current, description: description ?? undefined });
  };

  const handleCreate = () => {
    if (!newKey) return;
    updateFlag.mutate(
      { flag: newKey, isEnabled: true, description: newDescription || undefined },
      { onSuccess: () => { setIsCreateOpen(false); setNewKey(''); setNewDescription(''); } }
    );
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-amber-500" /> Platform Feature Flags
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Real, persisted feature toggles (GET/PATCH /super-admin/feature-flags).
          </p>
        </div>
        <Button size="sm" onClick={() => setIsCreateOpen(true)} className="bg-amber-600 hover:bg-amber-500 text-white text-xs">
          <Plus className="h-3.5 w-3.5 mr-1" /> New Flag
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-10 text-slate-400 gap-2 text-xs">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading feature flags…
        </div>
      ) : !flags || flags.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-10">No feature flags exist yet.</p>
      ) : (
        <div className="space-y-3">
          {flags.map((flag) => (
            <div key={flag.key} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs shadow-sm">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="font-mono text-[10px] bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded">
                    {flag.key}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{flag.description ?? 'No description'}</p>
              </div>
              <Button
                size="sm"
                variant={flag.isEnabled ? 'default' : 'outline'}
                onClick={() => toggleFlag(flag.key, flag.isEnabled, flag.description)}
                disabled={updateFlag.isPending}
                className={flag.isEnabled ? 'bg-amber-600 hover:bg-amber-500 text-white text-xs' : 'text-xs border-slate-200 dark:border-slate-800'}
              >
                {flag.isEnabled ? <><Check className="h-3.5 w-3.5 mr-1" /> ENABLED</> : 'DISABLED'}
              </Button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>New Feature Flag</DialogTitle></DialogHeader>
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Flag Key</label>
              <Input value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="e.g. ENABLE_NEW_FEATURE" />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Description (optional)</label>
              <Input value={newDescription} onChange={(e) => setNewDescription(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} className="text-xs">Cancel</Button>
            <Button onClick={handleCreate} disabled={!newKey || updateFlag.isPending} className="text-xs bg-amber-600 hover:bg-amber-500 text-white">
              {updateFlag.isPending && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />} Create (Enabled)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
