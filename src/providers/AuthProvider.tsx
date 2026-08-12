'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { demoUser } from '@/lib/mock/users';

export type Role = 'USER' | 'ADMIN' | 'SUPER_ADMIN' | 'MODERATOR';

interface AuthUser extends Omit<typeof demoUser, 'id'> {
  id: string;
  roles: Role[];
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token?: string, roles?: Role[], customUser?: Partial<AuthUser>, targetRoute?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: () => {},
  logout: () => {},
});

const mockAuthUser: AuthUser = {
  ...demoUser,
  roles: ['USER'],
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth-token') : null;
    const storedUserData = typeof window !== 'undefined' ? localStorage.getItem('dfx-user-data') : null;
    
    if (token) {
      let parsedUser = mockAuthUser;
      try {
        if (storedUserData) {
          parsedUser = { ...mockAuthUser, ...JSON.parse(storedUserData) };
        }
      } catch {
        parsedUser = mockAuthUser;
      }

      const t = setTimeout(() => {
        setUser(parsedUser);
        setIsLoading(false);
      }, 100);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => setIsLoading(false), 0);
      return () => clearTimeout(t);
    }
  }, []);

  const login = (
    token: string = 'mock-jwt-token', 
    roles: Role[] = ['USER'], 
    customUser?: Partial<AuthUser>,
    targetRoute?: string
  ) => {
    localStorage.setItem('auth-token', token);
    document.cookie = `auth-token=${token}; path=/; max-age=86400`; 

    let primaryRole: Role = 'USER';
    if (roles.includes('SUPER_ADMIN')) primaryRole = 'SUPER_ADMIN';
    else if (roles.includes('ADMIN')) primaryRole = 'ADMIN';

    document.cookie = `user-role=${primaryRole}; path=/; max-age=86400`;

    const userData: AuthUser = {
      ...mockAuthUser,
      ...customUser,
      id: customUser?.id || mockAuthUser.id,
      name: customUser?.name || mockAuthUser.name,
      email: customUser?.email || mockAuthUser.email,
      roles,
    };

    localStorage.setItem('dfx-user-data', JSON.stringify(userData));
    setUser(userData);
    
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const callbackUrl = params?.get('callbackUrl');

    if (targetRoute) {
      router.push(targetRoute);
    } else if (primaryRole === 'SUPER_ADMIN') {
      router.push(callbackUrl || '/super-admin/dashboard');
    } else if (primaryRole === 'ADMIN') {
      router.push(callbackUrl || '/admin/dashboard');
    } else {
      router.push(callbackUrl || '/home');
    }
  };

  const logout = () => {
    localStorage.removeItem('auth-token');
    localStorage.removeItem('dfx-user-data');
    document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; path=/';
    document.cookie = 'user-role=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT; path=/';
    setUser(null);
    router.push('/auth/login');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
