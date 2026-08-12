'use client';

import React from 'react';
import { useTenantStore } from '@/stores/tenant.store';

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const activeTenant = useTenantStore((state) => state.activeTenant);

  return (
    <div data-tenant-id={activeTenant.id} data-tenant-slug={activeTenant.slug}>
      {children}
    </div>
  );
}
