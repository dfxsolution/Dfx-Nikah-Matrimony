import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ColorTokens {
  primary: string;
  secondary: string;
  accent: string;
  gold: string;
  background: string;
  surface: string;
  header: string;
  footer: string;
  textMuted: string;
  border: string;
}

export type ThemeColors = ColorTokens;

export interface StorefrontControls {
  headerStyle: 'standard' | 'minimal' | 'glass';
  footerStyle: 'simple' | 'extended';
  showTrustBadges: boolean;
  enableDarkModeToggle: boolean;
}

export interface TypographyTokens {
  fontFamilyHeading: string;
  fontFamilyBody: string;
  baseFontSize: number;
}

export interface DesignTokens {
  borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'full';
  buttonStyle: 'flat' | 'gradient' | 'glass' | 'bordered';
  cardStyle: 'flat' | 'elevated' | 'glass' | 'bordered';
}

export interface ThemeVersion {
  version: number;
  publishedAt: string;
  publishedBy: string;
  colors: ColorTokens;
  controls: StorefrontControls;
}

export type ThemePresetName = 'EMERALD_NIKAH' | 'ROYAL_PURPLE' | 'GOLD_LUXURY' | 'ISLAMIC_TEAL' | 'MIDNIGHT_SLATE';

export const themePresets: Record<ThemePresetName, { name: string; colors: ColorTokens }> = {
  EMERALD_NIKAH: {
    name: 'Emerald Nikah',
    colors: {
      primary: '#059669',
      secondary: '#10b981',
      accent: '#34d399',
      gold: '#d97706',
      background: '#FAFBFC',
      surface: '#FFFFFF',
      header: '#FFFFFF',
      footer: '#064e3b',
      textMuted: '#64748B',
      border: '#E5E7EB',
    },
  },
  ROYAL_PURPLE: {
    name: 'Royal Purple',
    colors: {
      primary: '#6C4CF1',
      secondary: '#3B82F6',
      accent: '#10B981',
      gold: '#D97706',
      background: '#FAFBFC',
      surface: '#FFFFFF',
      header: '#FFFFFF',
      footer: '#1E293B',
      textMuted: '#64748B',
      border: '#E5E7EB',
    },
  },
  GOLD_LUXURY: {
    name: 'Gold Luxury',
    colors: {
      primary: '#d97706',
      secondary: '#b45309',
      accent: '#f59e0b',
      gold: '#fbbf24',
      background: '#FFFDF5',
      surface: '#FFFFFF',
      header: '#FFFFFF',
      footer: '#451a03',
      textMuted: '#78350f',
      border: '#FDE68A',
    },
  },
  ISLAMIC_TEAL: {
    name: 'Islamic Teal',
    colors: {
      primary: '#0d9488',
      secondary: '#14b8a6',
      accent: '#2dd4bf',
      gold: '#f59e0b',
      background: '#F0FDFA',
      surface: '#FFFFFF',
      header: '#FFFFFF',
      footer: '#134e4a',
      textMuted: '#475569',
      border: '#CCFBF1',
    },
  },
  MIDNIGHT_SLATE: {
    name: 'Midnight Slate',
    colors: {
      primary: '#475569',
      secondary: '#64748b',
      accent: '#8b5cf6',
      gold: '#f59e0b',
      background: '#F8FAFC',
      surface: '#FFFFFF',
      header: '#FFFFFF',
      footer: '#0f172a',
      textMuted: '#64748B',
      border: '#E2E8F0',
    },
  },
};

interface ThemeState {
  themeMode: ThemeMode;
  colors: ColorTokens;
  controls: StorefrontControls;
  typography: TypographyTokens;
  tokens: DesignTokens;
  activeVersion: number;
  versionHistory: ThemeVersion[];
  isDraftModified: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  updateColors: (newColors: Partial<ColorTokens>) => void;
  updateControls: (newControls: Partial<StorefrontControls>) => void;
  updateTypography: (newTypography: Partial<TypographyTokens>) => void;
  updateTokens: (newTokens: Partial<DesignTokens>) => void;
  applyPreset: (preset: ThemePresetName) => void;
  publishTheme: (publishedBy: string) => void;
  rollbackTheme: (targetVersion: number, adminId?: string) => void;
  applyCssVariables: () => void;
  resetToDefaults: () => void;
}

const defaultColors: ColorTokens = {
  primary: '#6C4CF1',
  secondary: '#3B82F6',
  accent: '#10B981',
  gold: '#D97706',
  background: '#FAFBFC',
  surface: '#FFFFFF',
  header: '#FFFFFF',
  footer: '#1E293B',
  textMuted: '#64748B',
  border: '#E5E7EB',
};

const defaultControls: StorefrontControls = {
  headerStyle: 'standard',
  footerStyle: 'extended',
  showTrustBadges: true,
  enableDarkModeToggle: true,
};

const defaultTypography: TypographyTokens = {
  fontFamilyHeading: 'Playfair Display',
  fontFamilyBody: 'Plus Jakarta Sans',
  baseFontSize: 16,
};

const defaultTokens: DesignTokens = {
  borderRadius: 'md',
  buttonStyle: 'gradient',
  cardStyle: 'elevated',
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      themeMode: 'light',
      colors: defaultColors,
      controls: defaultControls,
      typography: defaultTypography,
      tokens: defaultTokens,
      activeVersion: 1,
      versionHistory: [
        {
          version: 1,
          publishedAt: new Date().toISOString(),
          publishedBy: 'System Baseline',
          colors: defaultColors,
          controls: defaultControls,
        },
      ],
      isDraftModified: false,

      setThemeMode: (mode: ThemeMode) => {
        set({ themeMode: mode });
        if (typeof window !== 'undefined') {
          const root = document.documentElement;
          if (mode === 'dark') {
            root.classList.add('dark');
          } else if (mode === 'light') {
            root.classList.remove('dark');
          } else {
            const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (systemDark) root.classList.add('dark');
            else root.classList.remove('dark');
          }
        }
      },

      updateColors: (newColors) =>
        set((state) => ({
          colors: { ...state.colors, ...newColors },
          isDraftModified: true,
        })),

      updateControls: (newControls) =>
        set((state) => ({
          controls: { ...state.controls, ...newControls },
          isDraftModified: true,
        })),

      updateTypography: (newTypography) =>
        set((state) => ({
          typography: { ...state.typography, ...newTypography },
          isDraftModified: true,
        })),

      updateTokens: (newTokens) =>
        set((state) => ({
          tokens: { ...state.tokens, ...newTokens },
          isDraftModified: true,
        })),

      applyPreset: (presetName) => {
        const preset = themePresets[presetName];
        if (preset) {
          set({
            colors: preset.colors,
            isDraftModified: true,
          });
          get().applyCssVariables();
        }
      },

      publishTheme: (publishedBy: string) => {
        const state = get();
        const nextVersion = state.activeVersion + 1;
        const newHistoryRecord: ThemeVersion = {
          version: nextVersion,
          publishedAt: new Date().toISOString(),
          publishedBy,
          colors: state.colors,
          controls: state.controls,
        };

        set({
          activeVersion: nextVersion,
          versionHistory: [newHistoryRecord, ...state.versionHistory],
          isDraftModified: false,
        });
      },

      rollbackTheme: (targetVersion: number) => {
        const state = get();
        const found = state.versionHistory.find((v) => v.version === targetVersion);
        if (found) {
          set({
            colors: found.colors,
            controls: found.controls,
            activeVersion: targetVersion,
            isDraftModified: false,
          });
        }
      },

      applyCssVariables: () => {
        if (typeof window !== 'undefined') {
          const root = document.documentElement;
          const { colors } = get();
          root.style.setProperty('--color-primary', colors.primary);
          root.style.setProperty('--color-secondary', colors.secondary);
          root.style.setProperty('--color-accent', colors.accent);
          root.style.setProperty('--color-gold', colors.gold);
        }
      },

      resetToDefaults: () =>
        set({
          colors: defaultColors,
          controls: defaultControls,
          typography: defaultTypography,
          tokens: defaultTokens,
          isDraftModified: false,
        }),
    }),
    {
      name: 'dfx-theme-store',
    }
  )
);
