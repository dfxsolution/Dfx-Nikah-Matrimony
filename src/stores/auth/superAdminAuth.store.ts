import { create } from 'zustand';
import { AuthUserDTO, SessionDTO, LoginCredentialsDTO } from '@/domain/auth/types';
import { MockAuthRepository } from '@/repositories/auth/MockAuthRepository';

const authRepo = new MockAuthRepository();

interface SuperAdminAuthState {
  user: AuthUserDTO | null;
  session: SessionDTO | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: Omit<LoginCredentialsDTO, 'scope'>) => Promise<boolean>;
  logout: () => Promise<void>;
  initializeSession: () => Promise<void>;
}

export const useSuperAdminAuthStore = create<SuperAdminAuthState>((set) => ({
  user: null,
  session: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  initializeSession: async () => {
    set({ isLoading: true });
    try {
      const session = await authRepo.getCurrentSession('SUPER_ADMIN');
      if (session) {
        set({ user: session.user, session, isAuthenticated: true, isLoading: false, error: null });
      } else {
        set({ user: null, session: null, isAuthenticated: false, isLoading: false });
      }
    } catch {
      set({ user: null, session: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authRepo.login({ ...credentials, scope: 'SUPER_ADMIN' });
      if (res.success && res.session) {
        set({ user: res.session.user, session: res.session, isAuthenticated: true, isLoading: false });
        return true;
      } else {
        set({ error: res.error || 'Login failed', isLoading: false });
        return false;
      }
    } catch {
      set({ error: 'Network error', isLoading: false });
      return false;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    await authRepo.logout('SUPER_ADMIN');
    set({ user: null, session: null, isAuthenticated: false, isLoading: false });
  },
}));
