'use client';

import React, { useState } from 'react';
import { CreditCard, DollarSign, TrendingUp, RefreshCw, Download, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { exportToCsv } from '@/lib/utils/exportCsv';
import { TransactionDTO } from '@/domain/payment/types';

export default function AdminPaymentsPage() {
  const [transactions, setTransactions] = useState<TransactionDTO[]>([
    { id: 'tx-101', memberId: 'm-101', memberName: 'Zaid Rahman', planName: 'GOLD_MONTHLY', amount: 1499, currency: 'INR', gateway: 'RAZORPAY', status: 'SUCCESS', createdAt: '2026-08-08' },
    { id: 'tx-102', memberId: 'm-102', memberName: 'Fatima Al-Hassan', planName: 'PLATINUM_YEARLY', amount: 4999, currency: 'INR', gateway: 'RAZORPAY', status: 'SUCCESS', createdAt: '2026-08-07' },
    { id: 'tx-103', memberId: 'm-103', memberName: 'Tariq Mahmood', planName: 'GOLD_QUARTERLY', amount: 3499, currency: 'INR', gateway: 'STRIPE', status: 'REFUNDED', createdAt: '2026-08-05' },
  ]);

  const [refundedId, setRefundedId] = useState<string | null>(null);

  const handleRefund = (id: string) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'REFUNDED' } : t))
    );
    setRefundedId(id);
    setTimeout(() => setRefundedId(null), 2500);
  };

  const handleExport = () => {
    exportToCsv('payment_transactions', transactions as Record<string, unknown>[]);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-emerald-600 dark:text-emerald-400" /> Revenue & Payment Transactions
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Stripe & Razorpay Transaction Registers, Instant Refund Processing & Financial Analytics.
          </p>
        </div>
        <Button size="sm" onClick={handleExport} variant="outline" className="text-xs border-slate-200 dark:border-slate-800">
          <Download className="h-3.5 w-3.5 mr-1.5" /> Export Payment Ledger CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total MRR</span>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-heading">₹14,80,000</div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center">
            <TrendingUp className="h-3 w-3 mr-1" /> +18.2% from last month
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Subscribers</span>
            <CreditCard className="h-4 w-4 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-heading">1,420 Users</div>
          <p className="text-[11px] text-slate-500">Gold (65%), Platinum (35%)</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Refund Rate</span>
            <RefreshCw className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-heading">0.4%</div>
          <p className="text-[11px] text-slate-500">Well below 2.0% threshold</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Recent Transactions Register</h2>
        </div>

        <div className="space-y-2 text-xs">
          {transactions.map((tx) => (
            <div key={tx.id} className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">{tx.memberName} — {tx.planName}</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                  ID: {tx.id} • Gateway: {tx.gateway} • Amount: ₹{tx.amount}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    tx.status === 'SUCCESS'
                      ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30'
                  }`}
                >
                  {tx.status}
                </span>

                {tx.status === 'SUCCESS' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRefund(tx.id)}
                    className="text-xs border-slate-200 dark:border-slate-800 text-rose-600 hover:bg-rose-50"
                  >
                    {refundedId === tx.id ? <><Check className="h-3.5 w-3.5 mr-1" /> Refunded</> : 'Issue Refund'}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
