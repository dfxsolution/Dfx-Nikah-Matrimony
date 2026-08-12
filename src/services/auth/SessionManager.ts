import { AuthScope, SessionDTO } from '@/domain/auth/types';

export class SessionManager {
  private static getStorageKey(scope: AuthScope, keyType: 'session' | 'refresh'): string {
    const prefix = scope === 'MEMBER' ? 'member' : scope === 'ADMIN' ? 'admin' : 'super-admin';
    return `dfx-${prefix}-${keyType}`;
  }

  public static saveSession(session: SessionDTO): void {
    if (typeof window === 'undefined') return;

    const sessionKey = this.getStorageKey(session.scope, 'session');
    const refreshKey = this.getStorageKey(session.scope, 'refresh');

    localStorage.setItem(sessionKey, JSON.stringify(session));
    localStorage.setItem(refreshKey, session.refreshToken);

    // Save scope-isolated cookie
    document.cookie = `${sessionKey}=${session.token}; path=/; max-age=86400; SameSite=Lax`;
  }

  public static getSession(scope: AuthScope): SessionDTO | null {
    if (typeof window === 'undefined') return null;

    const sessionKey = this.getStorageKey(scope, 'session');
    const data = localStorage.getItem(sessionKey);

    if (!data) return null;

    try {
      const session: SessionDTO = JSON.parse(data);
      if (session.expiresAt && Date.now() > session.expiresAt) {
        this.clearSession(scope);
        return null;
      }
      return session;
    } catch {
      this.clearSession(scope);
      return null;
    }
  }

  public static clearSession(scope: AuthScope): void {
    if (typeof window === 'undefined') return;

    const sessionKey = this.getStorageKey(scope, 'session');
    const refreshKey = this.getStorageKey(scope, 'refresh');

    localStorage.removeItem(sessionKey);
    localStorage.removeItem(refreshKey);

    document.cookie = `${sessionKey}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }
}
