'use client';

import React, { useState } from 'react';
import { useMasterDataStore, MasterDataItem } from '@/stores/masterData.store';
import { MasterDataCategoryKey } from '@/repositories/masterData.repository';
import { Database, Plus, Check, Power } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminMasterDataPage() {
  const [activeCategory, setActiveCategory] = useState<MasterDataCategoryKey>('countries');
  const masterDataStore = useMasterDataStore();
  const items = (masterDataStore[activeCategory] as MasterDataItem[]) || [];

  const categories: { key: MasterDataCategoryKey; label: string }[] = [
    { key: 'countries', label: 'Geography (Countries)' },
    { key: 'languages', label: 'Languages & Locales' },
    { key: 'sects', label: 'Islamic Sects / Madhhab' },
    { key: 'practiceLevels', label: 'Religious Practice Levels' },
    { key: 'prayerFrequencies', label: 'Prayer Frequencies' },
    { key: 'educationLevels', label: 'Education Levels' },
    { key: 'occupations', label: 'Occupations & Professions' },
    { key: 'incomeRanges', label: 'Annual Income Ranges' },
    { key: 'documentTypes', label: 'Govt Verification Doc Types' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Database className="h-5 w-5 text-emerald-400" /> Enterprise Master Data Management (MDM)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Centralized Business Master Data: Zero Hardcoded Dropdowns in Storefront UI Components.
          </p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs">
          <Plus className="h-3.5 w-3.5 mr-1" /> Add New Item
        </Button>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              activeCategory === cat.key
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Items Table */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">
            Category Items ({items.length})
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900 text-slate-400 text-[11px] uppercase border-b border-slate-800">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Code</th>
                <th className="p-3">Label</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-900/50">
                  <td className="p-3 text-slate-500">#{item.order}</td>
                  <td className="p-3 text-teal-400 font-semibold">{item.code}</td>
                  <td className="p-3 text-white font-sans font-semibold">{item.label}</td>
                  <td className="p-3 text-slate-400">{item.category}</td>
                  <td className="p-3">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded border ${
                        item.isActive
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                      }`}
                    >
                      {item.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => masterDataStore.toggleItemStatus(activeCategory, item.id)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      <Power className="h-3.5 w-3.5 mr-1" /> Toggle
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
