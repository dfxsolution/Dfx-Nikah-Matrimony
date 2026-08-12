import { IAuthRepository } from './IAuthRepository';
import { AuthScope, LoginCredentialsDTO, LoginResponseDTO, SessionDTO, AuthAuditEvent, AuthUserDTO } from '@/domain/auth/types';
import { SessionManager } from '@/services/auth/SessionManager';

export class MockAuthRepository implements IAuthRepository {
  private mockUsers: Record<AuthScope, AuthUserDTO> = {
    MEMBER: {
      id: 'MEM_001',
      name: 'Ayesha Rahman',
      email: 'ayesha@gmail.com',
      role: 'MEMBER',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      title: 'Verified Member',
    },
    ADMIN: {
      id: 'ADM_001',
      name: 'Admin Operations',
      email: 'admin@dfxnikah.com',
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      title: 'Operations Manager',
    },
    SUPER_ADMIN: {
      id: 'SADM_001',
      name: 'Platform Administrator',
      email: 'superadmin@dfxnikah.com',
      role: 'SUPER_ADMIN',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      title: 'Principal Systems Architect',
    },
  };

  async login(credentials: LoginCredentialsDTO): Promise<LoginResponseDTO> {
    const user = this.mockUsers[credentials.scope];

    const session: SessionDTO = {
      token: `mock-jwt-token-${credentials.scope.toLowerCase()}-${Date.now()}`,
      refreshToken: `mock-refresh-token-${credentials.scope.toLowerCase()}-${Date.now()}`,
      user,
      expiresAt: Date.now() + 86400 * 1000,
      scope: credentials.scope,
    };

    SessionManager.saveSession(session);

    await this.logAuditEvent({
      timestamp: new Date().toISOString(),
      userId: user.id,
      action: 'LOGIN_SUCCESS',
      scope: credentials.scope,
      ipAddress: '127.0.0.1',
      userAgent: 'MockBrowser/1.0',
    });

    return { success: true, session };
  }

  async getCurrentSession(scope: AuthScope): Promise<SessionDTO | null> {
    let session = SessionManager.getSession(scope);

    // If no stored session exists, initialize default scope session for smooth dev experience
    if (!session) {
      const user = this.mockUsers[scope];
      session = {
        token: `mock-jwt-token-${scope.toLowerCase()}-dev`,
        refreshToken: `mock-refresh-token-${scope.toLowerCase()}-dev`,
        user,
        expiresAt: Date.now() + 86400 * 1000,
        scope,
      };
      SessionManager.saveSession(session);
    }

    return session;
  }

  async logout(scope: AuthScope): Promise<void> {
    const currentSession = SessionManager.getSession(scope);
    if (currentSession) {
      await this.logAuditEvent({
        timestamp: new Date().toISOString(),
        userId: currentSession.user.id,
        action: 'LOGOUT',
        scope,
        ipAddress: '127.0.0.1',
        userAgent: 'MockBrowser/1.0',
      });
    }
    SessionManager.clearSession(scope);
  }

  async refreshToken(scope: AuthScope): Promise<SessionDTO | null> {
    const currentSession = await this.getCurrentSession(scope);
    if (!currentSession) return null;

    currentSession.expiresAt = Date.now() + 86400 * 1000;
    SessionManager.saveSession(currentSession);
    return currentSession;
  }

  async logAuditEvent(event: AuthAuditEvent): Promise<void> {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[AUTH AUDIT EVENT]: ${event.scope} | ${event.action} | User: ${event.userId} | ${event.timestamp}`);
    }
  }
}
