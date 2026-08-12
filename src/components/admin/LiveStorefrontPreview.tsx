'use client';

import React, { useState } from 'react';
import { Monitor, Smartphone, Tablet, Eye, Send, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useThemeStore } from '@/stores/theme.store';

export function LiveStorefrontPreview() {
  const [isOpen, setIsOpen] = useState(false);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const { colors, publishTheme, isDraftModified } = useThemeStore();

  const viewportWidths = {
    desktop: 'w-full',
    tablet: 'w-[768px]',
    mobile: 'w-[375px]',
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="text-xs border-purple-300 dark:border-purple-800 text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100"
      >
        <Eye className="h-3.5 w-3.5 mr-1.5" /> Storefront Live Preview
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-md font-sans">
          {/* Header Controls Bar */}
          <div className="h-14 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between text-white text-xs">
            <div className="flex items-center gap-3">
              <span className="font-bold font-heading text-sm text-purple-400">Live Storefront Preview</span>
              {isDraftModified && (
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-mono">
                  UNPUBLISHED DRAFT
                </span>
              )}
            </div>

            {/* Viewport Switcher */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setViewport('desktop')}
                className={`p-1.5 rounded transition-colors ${viewport === 'desktop' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                title="Desktop View (Full Width)"
              >
                <Monitor className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewport('tablet')}
                className={`p-1.5 rounded transition-colors ${viewport === 'tablet' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                title="Tablet View (768px)"
              >
                <Tablet className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewport('mobile')}
                className={`p-1.5 rounded transition-colors ${viewport === 'mobile' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'}`}
                title="Mobile View (375px)"
              >
                <Smartphone className="h-4 w-4" />
              </button>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                onClick={() => {
                  publishTheme('Admin Operator');
                }}
                className="bg-purple-600 hover:bg-purple-500 text-white text-xs"
              >
                <Send className="h-3.5 w-3.5 mr-1" /> Publish Live
              </Button>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Iframe Viewport Container */}
          <div className="flex-1 bg-slate-950 p-4 flex items-center justify-center overflow-auto">
            <div className={`h-full border border-slate-800 rounded-xl overflow-hidden shadow-2xl transition-all duration-300 ${viewportWidths[viewport]}`}>
              <iframe src="/home" className="w-full h-full bg-white" title="Storefront Live Preview" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
