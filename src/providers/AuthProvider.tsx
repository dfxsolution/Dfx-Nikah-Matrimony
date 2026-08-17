'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/features/auth/api/authService';
import type { AuthResponse } from '@/features/auth/types';

export type Role = 'MEMBER' | 'ADMIN' | 'SUPER_ADMIN';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  firstName?: string;
  avatar?: string;
  location?: string;
  roles: Role[];
  isVerified?: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (session: AuthResponse, targetRoute?: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: () => {},
  logout: async () => {},
});

function primaryRoleOf(roles: Role[]): Role {
  if (roles.includes('SUPER_ADMIN')) return 'SUPER_ADMIN';
  if (roles.includes('ADMIN')) return 'ADMIN';
  return 'MEMBER';
}

function clearClientAuthState() {
  localStorage.removeItem('auth-token');
  localStorage.removeItem('dfx-user-data');
  document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; path=/';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // On mount: if a token is present, verify it against the backend
  // (GET /auth/session). This is the ONLY path that can ever set
  // isAuthenticated=true — there is no fabricated/fallback session. An
  // invalid, expired, or missing token always results in isAuthenticated=false
  // and any stale local auth state is cleared.
  useEffect(() => {
    let cancelled = false;

    async function verifySession() {
      const token = localStorage.getItem('auth-token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const session = await authService.getSession(token);
        if (cancelled) return;

        if (!session.isAuthenticated) {
          clearClientAuthState();
          setUser(null);
          setIsLoading(false);
          return;
        }

        // GET /auth/session only returns {id, email, roles} — identity and
        // scope are always taken from THIS backend-verified response.
        // Display-only fields (name, avatar, etc.) that the session endpoint
        // does not return are read from the last-known local copy purely for
        // UI purposes; they carry no authorization weight.
        let displayFields: Partial<AuthUser> = {};
        try {
          const stored = localStorage.getItem('dfx-user-data');
          if (stored) displayFields = JSON.parse(stored);
        } catch {
          displayFields = {};
        }

        setUser({
          ...displayFields,
          id: session.user.id,
          email: session.user.email,
          roles: session.user.roles as Role[],
        });
        setIsLoading(false);
      } catch {
        if (cancelled) return;
        // Token invalid/expired/backend unreachable — never fabricate a
        // replacement session; fail closed.
        clearClientAuthState();
        setUser(null);
        setIsLoading(false);
      }
    }

    verifySession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    (session: AuthResponse, targetRoute?: string) => {
      localStorage.setItem('auth-token', session.token);
      document.cookie = `auth-token=${session.token}; path=/; max-age=86400`;

      const roles = session.user.roles as Role[];
      const userData: AuthUser = {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        roles,
        isVerified: session.user.isVerified,
      };

      localStorage.setItem('dfx-user-data', JSON.stringify(userData));
      setUser(userData);

      const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      const callbackUrl = params?.get('callbackUrl');
      const primaryRole = primaryRoleOf(roles);

      if (targetRoute) {
        router.push(targetRoute);
      } else if (primaryRole === 'SUPER_ADMIN') {
        router.push(callbackUrl || '/super-admin/dashboard');
      } else if (primaryRole === 'ADMIN') {
        router.push(callbackUrl || '/admin/dashboard');
      } else {
        router.push(callbackUrl || '/home');
      }
    },
    [router]
  );

  const logout = useCallback(async () => {
    const token = localStorage.getItem('auth-token');
    if (token) {
      try {
        // Genuinely revokes the session server-side (POST /auth/logout).
        // Best-effort: if the backend is unreachable we still clear local
        // state below so the frontend never appears logged-in while it
        // cannot confirm the session status.
        await authService.logout(token);
      } catch {
        // intentionally swallowed — see comment above
      }
    }
    clearClientAuthState();
    setUser(null);
    router.push('/auth/login');
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
