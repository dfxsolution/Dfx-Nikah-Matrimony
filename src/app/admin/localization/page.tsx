'use client';

import React from 'react';
import { Globe, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminLocalizationPage() {
  const translations = [
    { key: 'common.welcome', en: 'Welcome to DFX Nikah', ur: 'ڈی ایف ایکس نکاح میں خوش آمدید', ar: 'مرحبا بكم في نكاح DFX' },
    { key: 'common.verified_identity', en: 'Identity Verified', ur: 'تصدیق شدہ شناخت', ar: 'الهوية المؤكدة' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Globe className="h-5 w-5 text-emerald-400" /> Localization & Translation Management (RTL)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Multilingual Translation Keys, RTL Layout Rules, Currency & Date Formatting.
          </p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs">
          <Plus className="h-3.5 w-3.5 mr-1" /> Add Translation Key
        </Button>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-xs font-mono">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-slate-300 font-semibold font-sans">Active Translation Keys (2)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900 text-slate-400 text-[11px] uppercase border-b border-slate-800">
              <tr>
                <th className="p-3">Key</th>
                <th className="p-3">English (EN)</th>
                <th className="p-3">Urdu (UR - RTL)</th>
                <th className="p-3">Arabic (AR - RTL)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {translations.map((t) => (
                <tr key={t.key} className="hover:bg-slate-900/50">
                  <td className="p-3 text-teal-400 font-semibold">{t.key}</td>
                  <td className="p-3 text-white font-sans">{t.en}</td>
                  <td className="p-3 text-emerald-400 font-sans" dir="rtl">{t.ur}</td>
                  <td className="p-3 text-amber-400 font-sans" dir="rtl">{t.ar}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
