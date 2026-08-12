'use client';

import React, { useState } from 'react';
import { BookOpen, Shield, EyeOff, Save, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SuperAdminIslamicConfigPage() {
  const [saved, setSaved] = useState(false);
  const [rules, setRules] = useState({
    mandatoryWali: true,
    requireMahramContact: true,
    photoBlurByDefault: true,
    minMaleAge: 21,
    minFemaleAge: 18,
    hijriCalendarEnabled: true,
    autoModerateMessages: true,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Islamic Matrimony Configuration
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Nikah Guidelines, Mahram Rules, Sect Parameters, Hijri Calendar & Privacy Defaults (Super Admin Only).
          </p>
        </div>
        <Button size="sm" onClick={handleSave} className="bg-purple-600 hover:bg-purple-500 text-xs text-white">
          {saved ? <><Check className="h-3.5 w-3.5 mr-1" /> Saved Parameters</> : <><Save className="h-3.5 w-3.5 mr-1" /> Save Islamic Rules</>}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* Nikah & Guardian Rules */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading flex items-center gap-2">
            <Shield className="h-4 w-4 text-purple-600 dark:text-purple-400" /> Nikah & Guardian (Wali) Rules
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">Mandatory Wali Involvement</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Require Wali details for female profile verification</p>
              </div>
              <Button
                size="sm"
                variant={rules.mandatoryWali ? 'default' : 'outline'}
                onClick={() => setRules({ ...rules, mandatoryWali: !rules.mandatoryWali })}
                className={rules.mandatoryWali ? 'bg-purple-600 hover:bg-purple-500 text-white text-xs' : 'text-xs border-slate-200 dark:border-slate-800'}
              >
                {rules.mandatoryWali ? 'REQUIRED' : 'OPTIONAL'}
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">Mahram Contact Gate</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Include Mahram contact options in direct messaging</p>
              </div>
              <Button
                size="sm"
                variant={rules.requireMahramContact ? 'default' : 'outline'}
                onClick={() => setRules({ ...rules, requireMahramContact: !rules.requireMahramContact })}
                className={rules.requireMahramContact ? 'bg-purple-600 hover:bg-purple-500 text-white text-xs' : 'text-xs border-slate-200 dark:border-slate-800'}
              >
                {rules.requireMahramContact ? 'ENABLED' : 'DISABLED'}
              </Button>
            </div>
          </div>
        </div>

        {/* Privacy & Photo Blur Defaults */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading flex items-center gap-2">
            <EyeOff className="h-4 w-4 text-amber-500" /> Privacy & Photo Blur Defaults
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">Photo Blur By Default</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Blur photos until mutual interest is accepted</p>
              </div>
              <Button
                size="sm"
                variant={rules.photoBlurByDefault ? 'default' : 'outline'}
                onClick={() => setRules({ ...rules, photoBlurByDefault: !rules.photoBlurByDefault })}
                className={rules.photoBlurByDefault ? 'bg-purple-600 hover:bg-purple-500 text-white text-xs' : 'text-xs border-slate-200 dark:border-slate-800'}
              >
                {rules.photoBlurByDefault ? 'BLURRED' : 'UNBLURRED'}
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">Hijri Islamic Calendar</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Display dual Hijri / Gregorian dates across platform</p>
              </div>
              <Button
                size="sm"
                variant={rules.hijriCalendarEnabled ? 'default' : 'outline'}
                onClick={() => setRules({ ...rules, hijriCalendarEnabled: !rules.hijriCalendarEnabled })}
                className={rules.hijriCalendarEnabled ? 'bg-purple-600 hover:bg-purple-500 text-white text-xs' : 'text-xs border-slate-200 dark:border-slate-800'}
              >
                {rules.hijriCalendarEnabled ? 'ACTIVE' : 'OFF'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
