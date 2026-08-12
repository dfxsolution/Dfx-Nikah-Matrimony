import { useThemeStore, ThemeColors, StorefrontControls, ThemeVersion } from '@/stores/theme.store';

export interface IThemeRepository {
  getTheme(): Promise<{ colors: ThemeColors; controls: StorefrontControls; activeVersion: number }>;
  updateColors(colors: Partial<ThemeColors>): Promise<void>;
  updateControls(controls: Partial<StorefrontControls>): Promise<void>;
  publishTheme(publisher: string): Promise<void>;
  rollbackTheme(versionNumber: number): Promise<void>;
  getVersionHistory(): Promise<ThemeVersion[]>;
}

export class ThemeRepository implements IThemeRepository {
  public async getTheme() {
    const store = useThemeStore.getState();
    return {
      colors: store.colors,
      controls: store.controls,
      activeVersion: store.activeVersion,
    };
  }

  public async updateColors(colors: Partial<ThemeColors>): Promise<void> {
    useThemeStore.getState().updateColors(colors);
  }

  public async updateControls(controls: Partial<StorefrontControls>): Promise<void> {
    useThemeStore.getState().updateControls(controls);
  }

  public async publishTheme(publisher: string): Promise<void> {
    useThemeStore.getState().publishTheme(publisher);
  }

  public async rollbackTheme(versionNumber: number): Promise<void> {
    useThemeStore.getState().rollbackTheme(versionNumber);
  }

  public async getVersionHistory(): Promise<ThemeVersion[]> {
    return useThemeStore.getState().versionHistory;
  }
}

export const themeRepository = new ThemeRepository();
