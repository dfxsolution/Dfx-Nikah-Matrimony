import { create } from 'zustand';

export interface ToastMessage {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'info' | 'warning';
}

interface UIState {
  activeModal: string | null;
  activeDrawer: string | null;
  activeProfile: Record<string, unknown> | object | null;
  loading: boolean;
  toastQueue: ToastMessage[];
  theme: 'light' | 'dark';
  mobileNavOpen: boolean;

  openModal: (modalId: string) => void;
  closeModal: () => void;
  openProfileModal: (profile: object) => void;
  closeProfileModal: () => void;
  addToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
  setLoading: (loading: boolean) => void;
  toggleMobileNav: () => void;
}



export const useUIStore = create<UIState>((set) => ({
  activeModal: null,
  activeDrawer: null,
  activeProfile: null,
  loading: false,
  toastQueue: [],
  theme: 'light',
  mobileNavOpen: false,

  openModal: (modalId) => set({ activeModal: modalId }),
  closeModal: () => set({ activeModal: null }),
  openProfileModal: (profile) => set({ activeProfile: profile, activeModal: 'PROFILE_DETAILS' }),
  closeProfileModal: () => set({ activeProfile: null, activeModal: null }),
  addToast: (message, type = 'info') =>
    set((state) => ({
      toastQueue: [...state.toastQueue, { id: Date.now().toString(), message, type }],
    })),
  removeToast: (id) =>
    set((state) => ({
      toastQueue: state.toastQueue.filter((t) => t.id !== id),
    })),
  setLoading: (loading) => set({ loading }),
  toggleMobileNav: () => set((state) => ({ mobileNavOpen: !state.mobileNavOpen })),
}));
