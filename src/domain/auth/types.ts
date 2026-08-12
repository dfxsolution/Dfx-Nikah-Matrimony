export type AuthScope = 'MEMBER' | 'ADMIN' | 'SUPER_ADMIN';

export type UserRole = 'MEMBER' | 'ADMIN' | 'SUPER_ADMIN';

export interface AuthUserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  title?: string;
  permissions?: string[];
}

export interface SessionDTO {
  token: string;
  refreshToken: string;
  user: AuthUserDTO;
  expiresAt: number;
  scope: AuthScope;
}

export interface LoginCredentialsDTO {
  email: string;
  password?: string;
  scope: AuthScope;
  authMethod?: 'EMAIL_PASSWORD' | 'GOOGLE' | 'APPLE' | 'OTP';
  rememberMe?: boolean;
}

export interface LoginResponseDTO {
  success: boolean;
  session?: SessionDTO;
  error?: string;
}

export interface AuthAuditEvent {
  timestamp: string;
  userId: string;
  action: 'LOGIN_SUCCESS' | 'LOGIN_FAILED' | 'LOGOUT' | 'TOKEN_REFRESH' | 'SESSION_EXPIRED';
  scope: AuthScope;
  ipAddress: string;
  userAgent: string;
}
