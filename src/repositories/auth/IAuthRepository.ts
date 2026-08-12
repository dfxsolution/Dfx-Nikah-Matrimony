import { AuthScope, LoginCredentialsDTO, LoginResponseDTO, SessionDTO, AuthAuditEvent } from '@/domain/auth/types';

export interface IAuthRepository {
  login(credentials: LoginCredentialsDTO): Promise<LoginResponseDTO>;
  getCurrentSession(scope: AuthScope): Promise<SessionDTO | null>;
  logout(scope: AuthScope): Promise<void>;
  refreshToken(scope: AuthScope): Promise<SessionDTO | null>;
  logAuditEvent(event: AuthAuditEvent): Promise<void>;
}
