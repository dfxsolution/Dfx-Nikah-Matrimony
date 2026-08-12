'use client';

import React from 'react';
import { useAdminStore } from '@/stores/admin.store';
import { ShieldAlert } from 'lucide-react';

export default function SuperAdminAuditLogsPage() {
  const auditLogs = useAdminStore((state) => state.auditLogs);

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-500" /> System Audit Trail & Event Logs
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Immutable Operations Log: Super Admin Overrides, Verification Approvals & Security Configuration Changes.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs font-mono shadow-sm">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-slate-900 dark:text-slate-300 font-semibold font-sans">Recorded Audit Events ({auditLogs.length})</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 text-[11px] uppercase border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Operator</th>
                <th className="p-3">Role</th>
                <th className="p-3">Action</th>
                <th className="p-3">Category</th>
                <th className="p-3">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                  <td className="p-3 text-slate-500 dark:text-slate-400">{log.timestamp}</td>
                  <td className="p-3 text-slate-900 dark:text-white font-semibold">{log.adminId}</td>
                  <td className="p-3 text-amber-600 dark:text-amber-400">{log.adminRole}</td>
                  <td className="p-3 text-purple-600 dark:text-purple-400">{log.action}</td>
                  <td className="p-3 text-slate-700 dark:text-slate-300">{log.category}</td>
                  <td className="p-3 text-slate-400">{log.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
