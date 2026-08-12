import { create } from 'zustand';

export interface DesignTokens {
  borderRadius: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  shadowIntensity: 'subtle' | 'medium' | 'dramatic' | 'none';
  animationSpeed: 'fast' | 'normal' | 'slow' | 'none';
  buttonStyle: 'rounded' | 'pill' | 'sharp';
  cardStyle: 'bordered' | 'elevated' | 'glassmorphic';
  spacingScale: 'compact' | 'comfortable' | 'spacious';
  typographyScale: 'standard' | 'large' | 'compact';
}

interface DesignSystemState {
  tokens: DesignTokens;
  updateTokens: (newTokens: Partial<DesignTokens>) => void;
}

export const useDesignSystemStore = create<DesignSystemState>((set) => ({
  tokens: {
    borderRadius: 'md',
    shadowIntensity: 'medium',
    animationSpeed: 'normal',
    buttonStyle: 'rounded',
    cardStyle: 'elevated',
    spacingScale: 'comfortable',
    typographyScale: 'standard',
  },
  updateTokens: (newTokens) =>
    set((state) => ({
      tokens: { ...state.tokens, ...newTokens },
    })),
}));
