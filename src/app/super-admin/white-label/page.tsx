'use client';

import React, { useState } from 'react';
import { useThemeStore, themePresets, ThemePresetName } from '@/stores/theme.store';
import { Palette, Eye, Send, Check, Image as ImageIcon, Type, Sparkles, Layout, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SuperAdminWhiteLabelStudioPage() {
  const { colors, updateColors, activeVersion, publishTheme, applyPreset } = useThemeStore();
  const [activeTab, setActiveTab] = useState<'presets' | 'branding' | 'colors' | 'typography' | 'buttons' | 'cards'>('presets');
  const [published, setPublished] = useState(false);
  const [activePreset, setActivePreset] = useState<ThemePresetName>('ROYAL_PURPLE');

  const handlePublish = () => {
    publishTheme('Super Admin Operator');
    setPublished(true);
    setTimeout(() => setPublished(false), 3000);
  };

  const handleSelectPreset = (key: ThemePresetName) => {
    setActivePreset(key);
    applyPreset(key);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Palette className="h-5 w-5 text-amber-500" /> White Label Studio
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Complete Branding Engine: Theme Presets, Colors, Typography, Button Styles & Card Tokens.
          </p>
        </div>
        <Button size="sm" onClick={handlePublish} className="bg-amber-600 hover:bg-amber-500 text-xs text-white">
          {published ? <><Check className="h-3.5 w-3.5 mr-1" /> Published Version {activeVersion + 1}</> : <><Send className="h-3.5 w-3.5 mr-1" /> Publish Theme Release</>}
        </Button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none">
        <button
          onClick={() => setActiveTab('presets')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'presets'
              ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" /> Theme Presets
        </button>
        <button
          onClick={() => setActiveTab('branding')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'branding'
              ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5" /> Branding Assets
        </button>
        <button
          onClick={() => setActiveTab('colors')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            activeTab === 'colors'
              ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Palette className="h-3.5 w-3.5" /> Color Tokens
        </button>
      </div>

      {/* Presets Tab */}
      {activeTab === 'presets' && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">
            Curated Enterprise Theme Presets
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {(Object.keys(themePresets) as ThemePresetName[]).map((key) => {
              const preset = themePresets[key];
              const isSelected = activePreset === key;
              return (
                <div
                  key={key}
                  onClick={() => handleSelectPreset(key)}
                  className={`p-4 rounded-xl border bg-white dark:bg-slate-900 transition-all cursor-pointer space-y-3 relative shadow-sm ${
                    isSelected
                      ? 'border-amber-500 ring-2 ring-amber-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-3 right-3 text-amber-500">
                      <CheckCircle2 className="h-5 w-5" />
                    </span>
                  )}

                  <div>
                    <span className="font-bold text-slate-900 dark:text-white font-heading text-sm">{preset.name}</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Preset Palette Token System</p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="h-6 w-6 rounded-full border border-slate-200" style={{ backgroundColor: preset.colors.primary }} title="Primary" />
                    <div className="h-6 w-6 rounded-full border border-slate-200" style={{ backgroundColor: preset.colors.secondary }} title="Secondary" />
                    <div className="h-6 w-6 rounded-full border border-slate-200" style={{ backgroundColor: preset.colors.gold }} title="Gold Accent" />
                    <div className="h-6 w-6 rounded-full border border-slate-200" style={{ backgroundColor: preset.colors.footer }} title="Footer Surface" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Colors Configurator */}
      {activeTab === 'colors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Primary & Accent Colors</h2>
            <div className="space-y-3">
              <div className="p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Primary Color (`--color-primary`)</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={colors.primary}
                    onChange={(e) => updateColors({ primary: e.target.value })}
                    className="h-8 w-12 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <input
                    type="text"
                    value={colors.primary}
                    onChange={(e) => updateColors({ primary: e.target.value })}
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-2 py-1 font-mono text-purple-600 dark:text-purple-400"
                  />
                </div>
              </div>

              <div className="p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Premium Gold Accent (`--color-gold`)</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={colors.gold}
                    onChange={(e) => updateColors({ gold: e.target.value })}
                    className="h-8 w-12 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <input
                    type="text"
                    value={colors.gold}
                    onChange={(e) => updateColors({ gold: e.target.value })}
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-2 py-1 font-mono text-amber-600 dark:text-amber-400"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-amber-500" /> Live Brand Tokens Preview
            </h2>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="p-3 rounded-lg text-white font-bold text-center transition-colors" style={{ backgroundColor: colors.primary }}>
                Primary Brand Button
              </div>
              <div className="p-3 rounded-lg text-white font-bold text-center transition-colors" style={{ backgroundColor: colors.gold }}>
                Gold Premium CTA
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
