'use client';

import React, { useState } from 'react';
import { SlidersHorizontal, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminRecommendationsPage() {
  const [weights, setWeights] = useState({
    age: 25,
    location: 20,
    education: 15,
    religiosity: 25,
    lifestyle: 15,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-emerald-400" /> Recommendation Engine Weight Configurator
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic Match Compatibility Algorithm Weights: Age, Location, Education & Religiosity.
          </p>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white font-heading">Compatibility Algorithm Weights</h2>

        <div className="space-y-4 text-xs">
          {Object.entries(weights).map(([key, val]) => (
            <div key={key} className="space-y-1">
              <div className="flex justify-between text-slate-300 font-semibold uppercase">
                <span>{key} Weight</span>
                <span className="text-emerald-400 font-mono">{val}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="50"
                value={val}
                onChange={(e) => setWeights({ ...weights, [key]: Number(e.target.value) })}
                className="w-full accent-emerald-500 bg-slate-800 h-2 rounded cursor-pointer"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
