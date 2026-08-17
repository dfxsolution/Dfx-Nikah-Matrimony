'use client';

import React from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { useAdminAuditLogs } from '@/features/admin/hooks/useAdminQueries';

/** Real, read-only ADM.010 (`GET /admin/audit-logs`). Members have no path to this data — real backend-enforced, not a frontend-only restriction. */
export default function AdminAuditLogsPage() {
  const { data, isLoading } = useAdminAuditLogs({ page: 1, pageSize: 100 });
  const auditLogs = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-400" /> Admin Audit Trail
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real platform audit log: who, what action, entity, previous &amp; new values, IP address.
          </p>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Total Audit Records: {data?.total ?? 0}</span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-10 text-slate-500 gap-2 text-xs">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading audit logs…
          </div>
        ) : auditLogs.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-10">No audit records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Admin</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Entity</th>
                  <th className="p-3">Previous Value</th>
                  <th className="p-3">New Value</th>
                  <th className="p-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/50">
                    <td className="p-3 text-slate-400">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="p-3 text-emerald-400 font-semibold">{log.adminId ?? 'system'}</td>
                    <td className="p-3 text-slate-200 font-semibold">{log.action}</td>
                    <td className="p-3 text-teal-400">{log.entityType ?? '—'}</td>
                    <td className="p-3 text-slate-400 max-w-[200px] truncate">{log.oldValue ? JSON.stringify(log.oldValue) : '—'}</td>
                    <td className="p-3 text-slate-200 max-w-[200px] truncate">{log.newValue ? JSON.stringify(log.newValue) : '—'}</td>
                    <td className="p-3 text-slate-500">{log.ipAddress ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
