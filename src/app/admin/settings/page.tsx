'use client';

import React, { useState } from 'react';
import { Cog, Building, Palette, Share2, Mail, Save, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminSettingsPage() {
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'branding' | 'seo' | 'notifications'>('general');
  const [saved, setSaved] = useState(false);

  const [settings, setSettings] = useState({
    businessName: 'DFX Nikah Matrimony',
    supportEmail: 'support@dfxnikah.com',
    supportPhone: '+91 98765 43210',
    officeAddress: 'Tech Park, Bangalore, India',
    primaryColor: '#0d9488',
    secondaryColor: '#d97706',
    seoTitle: 'DFX Nikah | Premium Islamic Matrimony Platform',
    seoDescription: 'Find compatible Muslim marriage partners securely and respectfully.',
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
            <Cog className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Business Settings & Branding
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            General Business Details, Logo, Brand Colors, Social Media, SEO & Notification Preferences.
          </p>
        </div>
        <Button size="sm" onClick={handleSave} className="bg-purple-600 hover:bg-purple-500 text-xs text-white">
          {saved ? <><Check className="h-3.5 w-3.5 mr-1" /> Saved Successfully</> : <><Save className="h-3.5 w-3.5 mr-1" /> Save Settings</>}
        </Button>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none">
        <button
          onClick={() => setActiveSubTab('general')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeSubTab === 'general'
              ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Building className="h-3.5 w-3.5" /> General Info
        </button>
        <button
          onClick={() => setActiveSubTab('branding')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeSubTab === 'branding'
              ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Palette className="h-3.5 w-3.5" /> Business Branding
        </button>
        <button
          onClick={() => setActiveSubTab('seo')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeSubTab === 'seo'
              ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Share2 className="h-3.5 w-3.5" /> Social & SEO
        </button>
        <button
          onClick={() => setActiveSubTab('notifications')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeSubTab === 'notifications'
              ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Mail className="h-3.5 w-3.5" /> Notification Templates
        </button>
      </div>

      {/* General Settings */}
      {activeSubTab === 'general' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 max-w-2xl shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Business Contact Details</h2>
          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-slate-700 dark:text-slate-300 font-medium">Business Name</label>
              <input
                type="text"
                value={settings.businessName}
                onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-700 dark:text-slate-300 font-medium">Support Email</label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600"
              />
            </div>
            <div className="space-y-1">
              <label className="text-slate-700 dark:text-slate-300 font-medium">Support Phone</label>
              <input
                type="text"
                value={settings.supportPhone}
                onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* Business Branding */}
      {activeSubTab === 'branding' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 max-w-2xl text-xs shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Brand Identity & Colors</h2>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-slate-700 dark:text-slate-300 font-medium">Primary Brand Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="h-8 w-12 rounded cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-1.5 font-mono text-purple-600 dark:text-purple-400"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
