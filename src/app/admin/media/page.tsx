'use client';

import React from 'react';
import { FolderOpen, Upload, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminMediaLibraryPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-emerald-400" /> Media & Asset Library
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Central Asset Repository: CMS Banners, Event Banners, Logos, Icons & Watermarks.
          </p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs">
          <Upload className="h-3.5 w-3.5 mr-1" /> Upload New Asset
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
          <div className="h-28 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
            <ImageIcon className="h-8 w-8 text-emerald-400/60" />
          </div>
          <div className="text-xs font-semibold text-slate-200 truncate">dfx-logo-white.svg</div>
          <div className="text-[10px] text-slate-400 font-mono">SVG • 12 KB</div>
        </div>
      </div>
    </div>
  );
}
