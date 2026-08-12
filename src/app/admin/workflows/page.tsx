'use client';

import React from 'react';
import { useAdminStore } from '@/stores/admin.store';
import { GitFork, Check, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminWorkflowsPage() {
  const workflowRules = useAdminStore((state) => state.workflowRules);
  const updateWorkflowRule = useAdminStore((state) => state.updateWorkflowRule);
  const addAuditLog = useAdminStore((state) => state.addAuditLog);

  const handleUpdate = (key: string, val: number) => {
    updateWorkflowRule(key, val);
    addAuditLog({
      adminId: 'admin-current',
      adminRole: 'SUPER_ADMIN',
      action: 'UPDATE_WORKFLOW_RULE',
      category: 'WORKFLOW',
      targetId: key,
      newValue: String(val),
      ipAddress: '127.0.0.1',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <GitFork className="h-5 w-5 text-emerald-400" /> Configurable Workflow Rule Engine
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Zero-Code Business Rule Configuration: Interest Limits, Expirations & Moderation Thresholds.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {workflowRules.map((rule) => (
          <div
            key={rule.id}
            className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white font-heading">{rule.name}</span>
                <span className="text-[10px] font-mono bg-slate-800 px-2 py-0.5 rounded text-emerald-400 border border-slate-700">
                  {rule.key}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  {rule.category}
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <HelpCircle className="h-3 w-3 text-slate-500 shrink-0" /> {rule.description}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="number"
                step={rule.key.includes('CONFIDENCE') ? '0.05' : '1'}
                value={Number(rule.value)}
                onChange={(e) => handleUpdate(rule.key, Number(e.target.value))}
                className="w-24 bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-center text-sm font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
              />
              <Button size="sm" variant="ghost" className="text-xs text-slate-400 hover:text-emerald-400">
                <Check className="h-4 w-4 mr-1" /> Saved
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
