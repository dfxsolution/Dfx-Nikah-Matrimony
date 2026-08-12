import { create } from 'zustand';

export interface Filters {
  hasPhoto?: boolean;
  premiumOnly?: boolean;
  onlineNow?: boolean;
  onlineOnly?: boolean;
  verifiedOnly?: boolean;
  ageRange?: [number, number] | number[];
  location?: string;
  sect?: string;
  practice?: string;
  religiousPractice?: string;
  sortBy?: string;
}

interface FilterState {
  filters: Filters;
  setFilter: (key: keyof Filters, value: Filters[keyof Filters]) => void;
  resetFilters: () => void;
  applyPreset: (preset: Filters) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  filters: {},
  
  setFilter: (key, value) => set((state) => ({
    filters: {
      ...state.filters,
      [key]: value
    }
  })),

  resetFilters: () => set({ filters: {} }),

  applyPreset: (preset) => set({ filters: preset })
}));
