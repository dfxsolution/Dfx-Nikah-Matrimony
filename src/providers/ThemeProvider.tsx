'use client';

import React, { useEffect } from 'react';
import { useThemeStore } from '@/stores/theme.store';

interface ThemeProviderProps {
  children: React.ReactNode;
  attribute?: string;
  defaultTheme?: string;
  disableTransitionOnChange?: boolean;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const applyCssVariables = useThemeStore((state) => state.applyCssVariables);

  useEffect(() => {
    applyCssVariables();
  }, [applyCssVariables]);

  return <>{children}</>;
}

