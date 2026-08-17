'use client';

import React from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { exportToCsv } from '@/lib/utils/exportCsv';
import { useAdminTransactions } from '@/features/admin/hooks/useAdminQueries';

/**
 * Real, read-only ADM.006 (`GET /admin/payments/transactions`) — no
 * refund/mutation endpoint exists (ADM.007 deferred, per the frozen
 * contract), so the old "Issue Refund" button and fabricated MRR/refund-rate
 * widgets are removed rather than left calling nothing real.
 */
export default function AdminPaymentsPage() {
  const { data, isLoading } = useAdminTransactions({ page: 1, pageSize: 100 });
  const transactions = data?.data ?? [];

  const handleExport = () => {
    exportToCsv('payment_transactions', transactions as unknown as Record<string, unknown>[]);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-emerald-600 dark:text-emerald-400" /> Payment Transactions
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Razorpay transaction register (read-only) — {data?.total ?? 0} total records.
          </p>
        </div>
        <Button size="sm" onClick={handleExport} variant="outline" className="text-xs border-slate-200 dark:border-slate-800">
          <Download className="h-3.5 w-3.5 mr-1.5" /> Export Transactions CSV
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Transactions Register</h2>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-10 text-slate-400 gap-2 text-xs">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading transactions…
          </div>
        ) : transactions.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-10">No transactions found.</p>
        ) : (
          <div className="space-y-2 text-xs">
            {transactions.map((tx) => (
              <div key={tx.id} className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-200">{tx.userName} — {tx.planName ?? 'Unknown Plan'}</span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                    ID: {tx.id} • Gateway: {tx.gateway} • Amount: ₹{tx.amount.toLocaleString('en-IN')}
                  </p>
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    tx.status === 'SUCCESS'
                      ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                      : tx.status === 'REFUNDED'
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                      : 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30'
                  }`}
                >
                  {tx.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
