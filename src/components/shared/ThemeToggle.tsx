'use client';

import React, { useEffect } from 'react';
import { useThemeStore } from '@/stores/theme.store';
import { Sun, Moon, Laptop } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ThemeToggle({ className }: { className?: string }) {
  const { themeMode, setThemeMode } = useThemeStore();

  useEffect(() => {
    // Synchronize document theme class on mount
    setThemeMode(themeMode);
  }, [themeMode, setThemeMode]);

  const toggleNext = () => {
    if (themeMode === 'light') setThemeMode('dark');
    else if (themeMode === 'dark') setThemeMode('system');
    else setThemeMode('light');
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleNext}
      className={`h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-300 ${className}`}
      title={`Theme: ${themeMode.toUpperCase()} (Click to toggle)`}
    >
      {themeMode === 'light' && <Sun className="h-4 w-4 text-amber-500 transition-transform duration-300" />}
      {themeMode === 'dark' && <Moon className="h-4 w-4 text-indigo-400 transition-transform duration-300" />}
      {themeMode === 'system' && <Laptop className="h-4 w-4 text-teal-500 transition-transform duration-300" />}
    </Button>
  );
}
