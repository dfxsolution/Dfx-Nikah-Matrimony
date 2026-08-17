import { LoginRequest, RegisterRequest, AuthResponse, SessionCheckResponse } from '../types';
import { authApi } from '@/lib/api/authApi';

/**
 * Real backend-backed auth service (Phase 5A).
 *
 * This used to be a fully mocked module (fabricated tokens, hardcoded admin
 * email matching, simulated latency). It now calls the frozen Express
 * `/auth/*` contract for every operation — see
 * docs/BACKEND-CONTRACT-FREEZE.md and docs/PHASE-5A-AUTH-MIGRATION-PLAN.md.
 */
export const authService = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    return authApi.login(data.email, data.password);
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    return authApi.register(data.email, data.password, data.firstName, data.lastName);
  },

  async logout(token: string): Promise<void> {
    await authApi.logout(token);
  },

  async getSession(token: string): Promise<SessionCheckResponse> {
    return authApi.getSession(token);
  },
};
