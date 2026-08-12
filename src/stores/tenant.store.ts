import { create } from 'zustand';

export interface TenantConfig {
  id: string;
  name: string;
  slug: string;
  domain: string;
  logoUrl: string;
  primaryCountry: string;
  supportedCurrencies: string[];
  defaultCurrency: string;
  regionalPolicy: {
    minimumAge: number;
    mandatoryWali: boolean;
    verificationRequiredForMessaging: boolean;
  };
  isActive: boolean;
}

interface TenantState {
  activeTenant: TenantConfig;
  tenants: TenantConfig[];
  setActiveTenant: (tenantId: string) => void;
  addTenant: (tenant: Omit<TenantConfig, 'id'>) => void;
}

const defaultTenant: TenantConfig = {
  id: 'tenant-default',
  name: 'DFX Nikah Global',
  slug: 'dfx-global',
  domain: 'nikah.dfx.com',
  logoUrl: '/brand/dfx-logo.svg',
  primaryCountry: 'IN',
  supportedCurrencies: ['INR', 'AED', 'SAR', 'USD'],
  defaultCurrency: 'INR',
  regionalPolicy: {
    minimumAge: 18,
    mandatoryWali: false,
    verificationRequiredForMessaging: false,
  },
  isActive: true,
};

export const useTenantStore = create<TenantState>((set) => ({
  activeTenant: defaultTenant,
  tenants: [
    defaultTenant,
    {
      id: 'tenant-uae',
      name: 'DFX Nikah UAE',
      slug: 'dfx-uae',
      domain: 'nikah.ae',
      logoUrl: '/brand/dfx-uae-logo.svg',
      primaryCountry: 'AE',
      supportedCurrencies: ['AED', 'USD'],
      defaultCurrency: 'AED',
      regionalPolicy: {
        minimumAge: 18,
        mandatoryWali: true,
        verificationRequiredForMessaging: true,
      },
      isActive: true,
    },
  ],

  setActiveTenant: (tenantId) =>
    set((state) => {
      const found = state.tenants.find((t) => t.id === tenantId);
      return found ? { activeTenant: found } : state;
    }),

  addTenant: (tenantData) =>
    set((state) => {
      const newTenant: TenantConfig = {
        ...tenantData,
        id: `tenant-${Date.now()}`,
      };
      return { tenants: [...state.tenants, newTenant] };
    }),
}));
