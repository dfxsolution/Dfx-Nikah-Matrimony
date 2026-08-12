import { useMasterDataStore, MasterDataItem, MasterDataState } from '@/stores/masterData.store';

export type MasterDataCategoryKey = keyof Omit<MasterDataState, 'addItem' | 'updateItem' | 'toggleItemStatus'>;

export interface IMasterDataRepository {
  getItems(category: MasterDataCategoryKey): Promise<MasterDataItem[]>;
  addItem(category: MasterDataCategoryKey, item: Omit<MasterDataItem, 'id'>): Promise<MasterDataItem>;
  updateItem(category: MasterDataCategoryKey, id: string, updates: Partial<MasterDataItem>): Promise<void>;
  toggleStatus(category: MasterDataCategoryKey, id: string): Promise<void>;
}

export class MasterDataRepository implements IMasterDataRepository {
  public async getItems(category: MasterDataCategoryKey): Promise<MasterDataItem[]> {
    const store = useMasterDataStore.getState();
    const items = store[category];
    return Array.isArray(items) ? (items as MasterDataItem[]) : [];
  }

  public async addItem(category: MasterDataCategoryKey, item: Omit<MasterDataItem, 'id'>): Promise<MasterDataItem> {
    useMasterDataStore.getState().addItem(category, item);
    const store = useMasterDataStore.getState();
    const items = store[category] as MasterDataItem[];
    return items[items.length - 1];
  }

  public async updateItem(category: MasterDataCategoryKey, id: string, updates: Partial<MasterDataItem>): Promise<void> {
    useMasterDataStore.getState().updateItem(category, id, updates);
  }

  public async toggleStatus(category: MasterDataCategoryKey, id: string): Promise<void> {
    useMasterDataStore.getState().toggleItemStatus(category, id);
  }
}

export const masterDataRepository = new MasterDataRepository();

