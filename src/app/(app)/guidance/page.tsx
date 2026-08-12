'use client';

import React, { useState } from 'react';
import { BookOpen, Heart, Sparkles, Scale, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GuidanceHubPage() {
  const [activeTab, setActiveTab] = useState<'before' | 'nikah' | 'after' | 'inspiration'>('before');

  const tabs = [
    { id: 'before' as const, label: 'Before Marriage', icon: BookOpen },
    { id: 'nikah' as const, label: 'Nikah Services', icon: Scale },
    { id: 'after' as const, label: 'After Marriage', icon: Heart },
    { id: 'inspiration' as const, label: 'Daily Inspiration', icon: Sparkles },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 px-4 font-sans">
      <div className="border-b border-border pb-4 space-y-1">
        <h1 className="text-2xl font-bold text-foreground font-heading flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-primary" /> Islamic Marriage Guidance Center
        </h1>
        <p className="text-sm text-muted-foreground">
          Authentic educational resources, pre-marital checklists, and daily inspirations.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border overflow-x-auto pb-1 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Panels */}
      {activeTab === 'before' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-800 font-heading">
              1. Understanding Matrimonial Compatibility (Kafa&apos;ah)
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Islamic jurisprudence highlights the importance of compatibility (Kafa&apos;ah) in marriage to ensure stability and mutual support. Compatibility covers aspects like religiosity, moral character, and shared expectations.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-800 font-heading">
              2. Pre-Marital Checklist: Recommended Conversations
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Before proceeding to Nikah, it is recommended to discuss essential lifestyle, career, and financial priorities openly to align on mutual expectations.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'nikah' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-800 font-heading">
              The Pillars of Nikah (Marriage Contract)
            </h2>
            <div className="space-y-2 text-xs text-slate-600">
              <p>For a valid Islamic Nikah, the following conditions must be fulfilled:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Mutual Consent (Ijab & Qabul)</li>
                <li>Presence of the Wali (Guardian)</li>
                <li>Fulfillment of the Mahr (Matrimonial Gift)</li>
                <li>Presence of Two Reliable Witnesses</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'after' && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-800 font-heading">
              Building a Harmonious Islamic Household
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              A successful marriage is built on mutual respect, kindness, and spiritual companionship (Mawaddah & Rahmah). Continuing to learn together and practicing patience are core foundations of the household.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'inspiration' && (
        <div className="space-y-4">
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-1.5 text-primary text-xs font-semibold">
              <Sparkles className="h-4 w-4" />
              <span>Daily Matrimonial Inspiration</span>
            </div>
            <p className="text-sm font-medium italic text-slate-800 font-heading leading-relaxed">
              &quot;And of His signs is that He created for you from yourselves mates that you may find tranquility in them; and He placed between you affection and mercy...&quot;
            </p>
            <span className="text-[10px] text-slate-400 font-mono block">— Surah Ar-Rum, Verse 21</span>
          </div>
        </div>
      )}

    </div>
  );
}
