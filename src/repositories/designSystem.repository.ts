import { useDesignSystemStore, DesignTokens } from '@/stores/designSystem.store';

export interface IDesignSystemRepository {
  getTokens(): Promise<DesignTokens>;
  updateTokens(tokens: Partial<DesignTokens>): Promise<void>;
}

export class DesignSystemRepository implements IDesignSystemRepository {
  public async getTokens(): Promise<DesignTokens> {
    return useDesignSystemStore.getState().tokens;
  }

  public async updateTokens(tokens: Partial<DesignTokens>): Promise<void> {
    useDesignSystemStore.getState().updateTokens(tokens);
  }
}

export const designSystemRepository = new DesignSystemRepository();
