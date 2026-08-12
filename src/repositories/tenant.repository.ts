import { useTenantStore, TenantConfig } from '@/stores/tenant.store';

export interface ITenantRepository {
  getActiveTenant(): Promise<TenantConfig>;
  getTenants(): Promise<TenantConfig[]>;
  setActiveTenant(tenantId: string): Promise<void>;
  addTenant(tenant: Omit<TenantConfig, 'id'>): Promise<void>;
}

export class TenantRepository implements ITenantRepository {
  public async getActiveTenant(): Promise<TenantConfig> {
    return useTenantStore.getState().activeTenant;
  }

  public async getTenants(): Promise<TenantConfig[]> {
    return useTenantStore.getState().tenants;
  }

  public async setActiveTenant(tenantId: string): Promise<void> {
    useTenantStore.getState().setActiveTenant(tenantId);
  }

  public async addTenant(tenant: Omit<TenantConfig, 'id'>): Promise<void> {
    useTenantStore.getState().addTenant(tenant);
  }
}

export const tenantRepository = new TenantRepository();
