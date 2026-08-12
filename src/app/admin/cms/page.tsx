'use client';

import React, { useState } from 'react';
import { FileText, Plus, Edit, Trash2, Layout, HelpCircle, Heart, Star, Info, Shield, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminCMSPage() {
  const [activeSubTab, setActiveSubTab] = useState<'homepage' | 'hero' | 'faqs' | 'blogs' | 'stories' | 'testimonials' | 'about' | 'privacy' | 'terms' | 'footer' | 'contact'>('faqs');

  const cmsSubTabs = [
    { id: 'homepage', label: 'Homepage Content', icon: Layout },
    { id: 'hero', label: 'Hero Banners', icon: Layout },
    { id: 'faqs', label: 'FAQs Engine', icon: HelpCircle },
    { id: 'blogs', label: 'Blogs & Articles', icon: FileText },
    { id: 'stories', label: 'Success Stories', icon: Heart },
    { id: 'testimonials', label: 'User Testimonials', icon: Star },
    { id: 'about', label: 'About Us', icon: Info },
    { id: 'privacy', label: 'Privacy Policy', icon: Shield },
    { id: 'terms', label: 'Terms of Service', icon: Shield },
    { id: 'footer', label: 'Footer Links', icon: Layout },
    { id: 'contact', label: 'Contact Details', icon: Phone },
  ];

  const faqs = [
    { id: 'faq-1', question: 'How is privacy protected on DFX Nikah?', category: 'Privacy', status: 'PUBLISHED' },
    { id: 'faq-2', question: 'What is the role of Wali in Islamic Matrimony?', category: 'Guidance', status: 'PUBLISHED' },
  ];

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Storefront CMS Content Engine
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Manage Homepage Banners, FAQs, Blogs, Success Stories, Testimonials & Legal Terms.
          </p>
        </div>
        <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-xs text-white">
          <Plus className="h-3.5 w-3.5 mr-1" /> Add New Content Item
        </Button>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none">
        {cmsSubTabs.map((st) => {
          const Icon = st.icon;
          return (
            <button
              key={st.id}
              onClick={() => setActiveSubTab(st.id as typeof activeSubTab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                activeSubTab === st.id
                  ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{st.label}</span>
            </button>
          );
        })}
      </div>

      {/* FAQs Section */}
      {activeSubTab === 'faqs' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-300">Frequently Asked Questions ({faqs.length})</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 text-[11px] uppercase border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Question</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
                {faqs.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="p-3 text-slate-900 dark:text-white font-semibold">{f.question}</td>
                    <td className="p-3 text-purple-600 dark:text-purple-400 font-mono">{f.category}</td>
                    <td className="p-3 font-mono">
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                        {f.status}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <Button size="sm" variant="outline" className="text-xs border-slate-200 dark:border-slate-800">
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" variant="destructive" className="text-xs bg-rose-600">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
