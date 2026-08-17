/**
 * Real backend-backed auth API client (Phase 5A).
 *
 * Every function here calls the frozen Express `/auth/*` contract documented
 * in docs/BACKEND-CONTRACT-FREEZE.md. No mock data, no fabricated sessions —
 * a failed/unreachable call always throws rather than returning a fallback.
 *
 * Envelope unwrapping is shared via `httpClient.ts` — do not duplicate it here.
 */

import { apiRequest } from './httpClient';

export interface BackendAuthUser {
  id: string;
  email: string;
  name: string;
  roles: string[];
  isVerified: boolean;
}

export interface BackendAuthSession {
  token: string;
  refreshToken: string;
  expiresAt: number;
  user: BackendAuthUser;
}

export interface BackendSessionCheck {
  isAuthenticated: boolean;
  user: {
    id: string;
    email: string;
    roles: string[];
  };
}

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<BackendAuthSession>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string, firstName: string, lastName: string) =>
    apiRequest<BackendAuthSession>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, firstName, lastName }),
    }),

  logout: (token: string) =>
    apiRequest<{ success: boolean }>('/auth/logout', {
      method: 'POST',
      token,
    }),

  refresh: (refreshToken: string) =>
    apiRequest<{ token: string; refreshToken: string; expiresAt: number }>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    }),

  getSession: (token: string) =>
    apiRequest<BackendSessionCheck>('/auth/session', {
      method: 'GET',
      token,
    }),
};
