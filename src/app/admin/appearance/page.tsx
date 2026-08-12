'use client';

import React, { useState } from 'react';
import { useThemeStore } from '@/stores/theme.store';
import { Palette, Monitor, Smartphone, Tablet, Check, RotateCcw, Send, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';

import { CMSArticleDTO } from '@/domain/cms/types';

export default function AdminAppearancePage() {
  const { controls, updateControls, activeVersion, rollbackTheme, versionHistory } = useThemeStore();
  const cmsArticles = [
    { id: '1', title: 'Guide to Islamic Marriage & Compatibility in 2026' },
    { id: '2', title: 'Why Wali Involvement Strengthens Trust in Matrimony' },
  ];
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const [heroContent, setHeroContent] = useState({
    title: 'Find Your Righteous Islamic Marriage Partner',
    subtitle: '100% Verified Muslim Profiles, Shariah Compliant Privacy & Wali Assistance',
    ctaText: 'Browse Compatibility Matches',
  });

  const [saved, setSaved] = useState(false);

  const handleSaveContent = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Palette className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Storefront Content & Layout Preferences
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Business Admin Controls: Storefront Hero Banners, CTA Copy, Footer Links & Trust Badges.
          </p>
        </div>
        <Button size="sm" onClick={handleSaveContent} className="bg-purple-600 hover:bg-purple-500 text-xs text-white">
          {saved ? <><Check className="h-3.5 w-3.5 mr-1" /> Saved Content</> : <><Send className="h-3.5 w-3.5 mr-1" /> Save Storefront Content</>}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
        {/* Business Content Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Homepage Hero Banner Content</h2>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-slate-700 dark:text-slate-300 font-medium">Hero Heading Title</label>
                <input
                  type="text"
                  value={heroContent.title}
                  onChange={(e) => setHeroContent({ ...heroContent, title: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-700 dark:text-slate-300 font-medium">Hero Subtitle</label>
                <textarea
                  rows={2}
                  value={heroContent.subtitle}
                  onChange={(e) => setHeroContent({ ...heroContent, subtitle: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-700 dark:text-slate-300 font-medium">CTA Button Label</label>
                <input
                  type="text"
                  value={heroContent.ctaText}
                  onChange={(e) => setHeroContent({ ...heroContent, ctaText: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600"
                />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Storefront Layout Toggles</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-200">Show Islamic Trust Badges</span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Displays 100% Shariah Compliant badge on landing pages</p>
                </div>
                <Button
                  size="sm"
                  variant={controls.showTrustBadges ? 'default' : 'outline'}
                  onClick={() => updateControls({ showTrustBadges: !controls.showTrustBadges })}
                  className={controls.showTrustBadges ? 'bg-purple-600 hover:bg-purple-500 text-white text-xs' : 'text-xs border-slate-200 dark:border-slate-800'}
                >
                  {controls.showTrustBadges ? 'VISIBLE' : 'HIDDEN'}
                </Button>
              </div>

              <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-200">Enable Dark Mode Toggle for Members</span>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Allows storefront visitors to switch between light and dark themes</p>
                </div>
                <Button
                  size="sm"
                  variant={controls.enableDarkModeToggle ? 'default' : 'outline'}
                  onClick={() => updateControls({ enableDarkModeToggle: !controls.enableDarkModeToggle })}
                  className={controls.enableDarkModeToggle ? 'bg-purple-600 hover:bg-purple-500 text-white text-xs' : 'text-xs border-slate-200 dark:border-slate-800'}
                >
                  {controls.enableDarkModeToggle ? 'ENABLED' : 'DISABLED'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Live Multi-Viewport Preview Panel */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 font-heading">
                <Eye className="h-4 w-4 text-purple-600 dark:text-purple-400" /> Live Preview
              </span>
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                <Button size="icon" variant={viewport === 'desktop' ? 'default' : 'ghost'} onClick={() => setViewport('desktop')} className="h-6 w-6">
                  <Monitor className="h-3 w-3" />
                </Button>
                <Button size="icon" variant={viewport === 'tablet' ? 'default' : 'ghost'} onClick={() => setViewport('tablet')} className="h-6 w-6">
                  <Tablet className="h-3 w-3" />
                </Button>
                <Button size="icon" variant={viewport === 'mobile' ? 'default' : 'ghost'} onClick={() => setViewport('mobile')} className="h-6 w-6">
                  <Smartphone className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Preview Frame */}
            <div className={`mx-auto bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3 transition-all ${
              viewport === 'mobile' ? 'max-w-[280px]' : viewport === 'tablet' ? 'max-w-[360px]' : 'w-full'
            }`}>
              <div className="text-center space-y-2 py-4 border-b border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 font-bold uppercase tracking-widest block">STOREFRONT HERO</span>
                <h3 className="font-bold text-slate-900 dark:text-white font-heading text-sm">{heroContent.title}</h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">{heroContent.subtitle}</p>
                <Button size="sm" className="bg-purple-600 text-white text-[10px] px-3 py-1 font-semibold mt-2">
                  {heroContent.ctaText}
                </Button>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-mono">Published Content Items ({cmsArticles.length})</span>
                {cmsArticles.slice(0, 2).map((art) => (
                  <div key={art.id} className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px]">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{art.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Theme Version History */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-sm">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Version History</h3>
            <div className="space-y-2 text-xs">
              {versionHistory.map((v) => (
                <div key={v.version} className="p-2.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">Version {v.version}</span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">Published: {v.publishedAt.split('T')[0]}</p>
                  </div>
                  {v.version === activeVersion ? (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 font-mono">ACTIVE</span>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => rollbackTheme(v.version, 'Admin Operator')} className="text-xs border-slate-200 dark:border-slate-800">
                      Rollback to v{v.version}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
