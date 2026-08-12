'use client';

import * as React from 'react';
import { ThemeProvider } from './ThemeProvider';
import { QueryProvider } from './QueryProvider';
import { TenantProvider } from './TenantProvider';
import { AuthProvider } from './AuthProvider';
import { ModalProvider } from './ModalProvider';
import { DrawerProvider } from './DrawerProvider';

export function RootProvider({ children }: { children: React.ReactNode }) {
  return (
    <TenantProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        disableTransitionOnChange
      >
        <QueryProvider>
          <AuthProvider>
            {children}
            {/* Global UI Overlays */}
            <ModalProvider />
            <DrawerProvider />
          </AuthProvider>
        </QueryProvider>
      </ThemeProvider>
    </TenantProvider>
  );
}
