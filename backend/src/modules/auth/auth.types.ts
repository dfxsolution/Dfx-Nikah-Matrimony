/** Matches the DB CHECK constraint on user_roles.scope (migration 001). */
export type AuthScope = 'MEMBER' | 'ADMIN' | 'SUPER_ADMIN';

export interface AuthUserPayload {
  id: string;
  email: string;
  name: string;
  roles: AuthScope[];
  isVerified: boolean;
}

/** Response shape shared by AUTH.001 (login), AUTH.002 (register), AUTH.006, AUTH.007. */
export interface AuthTokenResponse {
  token: string;
  refreshToken: string;
  expiresAt: number;
  user: AuthUserPayload;
}
