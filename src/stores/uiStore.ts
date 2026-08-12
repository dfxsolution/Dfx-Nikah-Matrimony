import { create } from 'zustand';

type ModalType = 'reportUser' | 'blockUser' | 'upgradePremium' | 'galleryRequest' | null;
type DrawerType = 'profilePreview' | 'advancedFilters' | 'mobileMenu' | null;

interface UIState {
  activeModal: ModalType;
  modalData: unknown;
  openModal: (type: ModalType, data?: unknown) => void;
  closeModal: () => void;
  
  activeDrawer: DrawerType;
  drawerData: unknown;
  openDrawer: (type: DrawerType, data?: unknown) => void;
  closeDrawer: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeModal: null,
  modalData: null,
  openModal: (type, data) => set({ activeModal: type, modalData: data }),
  closeModal: () => set({ activeModal: null, modalData: null }),

  activeDrawer: null,
  drawerData: null,
  openDrawer: (type, data) => set({ activeDrawer: type, drawerData: data }),
  closeDrawer: () => set({ activeDrawer: null, drawerData: null }),
}));
