import { getAnonClient, getServiceRoleClient, getUserClient } from '../../config/supabase';
import { AppError, AuthenticationError, AuthorizationError, ConflictError } from '../../errors/AppError';
import { getScopesForUser } from '../../repositories/role.repository';
import { AuthScope, AuthTokenResponse, AuthUserPayload } from './auth.types';
import { LoginInput, PasswordResetConfirmInput, PasswordResetRequestInput, RefreshInput, RegisterInput } from './auth.validation';

function toUserPayload(user: {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
  email_confirmed_at?: string | null;
}, roles: AuthScope[]): AuthUserPayload {
  const firstName = (user.user_metadata?.first_name as string | undefined) ?? '';
  const lastName = (user.user_metadata?.last_name as string | undefined) ?? '';
  return {
    id: user.id,
    email: user.email ?? '',
    name: [firstName, lastName].filter(Boolean).join(' ') || (user.email ?? ''),
    roles,
    isVerified: Boolean(user.email_confirmed_at),
  };
}

function expiresAtMs(session: { expires_at?: number }): number {
  // Supabase returns expires_at in seconds since epoch.
  return session.expires_at ? session.expires_at * 1000 : Date.now() + 3600_000;
}

/**
 * Registers a new member.
 *
 * Supabase Auth (GoTrue) is the sole identity authority — signUp() creates
 * the auth.users row, which the 20260812001000_auth_sync.sql trigger mirrors
 * into public.users automatically (same id, matching email/name/auth_method).
 * This function does NOT touch public.users directly for that reason.
 *
 * It DOES use the service-role client for exactly one step: inserting the
 * new user's initial MEMBER role into user_roles. That table has no
 * self-service INSERT policy (role assignment must never be
 * client-controlled — see Checkpoint 3B role-isolation testing), so the
 * backend is the only thing that can grant it, immediately after a
 * successful signup and using nothing but the id Supabase Auth itself
 * just generated.
 */
export async function registerUser(input: RegisterInput): Promise<AuthTokenResponse> {
  const anon = getAnonClient();

  const { data, error } = await anon.auth.signUp({
    email: input.email,
    password: input.password,
    options: { data: { first_name: input.firstName, last_name: input.lastName } },
  });

  if (error) {
    if (error.status === 422 || /already registered/i.test(error.message)) {
      throw new ConflictError('An account with this email already exists');
    }
    throw new AppError(error.message, 400, 'REGISTRATION_FAILED');
  }

  if (!data.user) {
    throw new AppError('Registration did not return a user', 500, 'REGISTRATION_FAILED');
  }

  const serviceRole = getServiceRoleClient();
  const { error: roleError } = await serviceRole
    .from('user_roles')
    .insert({ user_id: data.user.id, role: 'MEMBER', scope: 'MEMBER' });

  if (roleError) {
    throw new AppError('Failed to assign initial role', 500, 'ROLE_ASSIGNMENT_FAILED');
  }

  if (!data.session) {
    // Local/staging config may require email confirmation before a session
    // is issued. The account exists and has a role; the client must sign in
    // after confirming. This still matches AUTH.002 semantics (account
    // created) while being honest about there being no session yet.
    throw new AppError(
      'Account created. Please check your email to confirm your account before logging in.',
      202,
      'EMAIL_CONFIRMATION_REQUIRED',
    );
  }

  return {
    token: data.session.access_token,
    refreshToken: data.session.refresh_token,
    expiresAt: expiresAtMs(data.session),
    user: toUserPayload(data.user, ['MEMBER']),
  };
}

async function signIn(email: string, password: string): Promise<{
  user: AuthUserPayload;
  session: { access_token: string; refresh_token: string; expires_at?: number };
  scopes: AuthScope[];
}> {
  const anon = getAnonClient();
  const { data, error } = await anon.auth.signInWithPassword({ email, password });

  if (error || !data.session || !data.user) {
    throw new AuthenticationError('Invalid email or password');
  }

  const userClient = getUserClient(data.session.access_token);
  const scopes = await getScopesForUser(userClient, data.user.id);

  return { user: toUserPayload(data.user, scopes), session: data.session, scopes };
}

export async function loginUser(input: LoginInput): Promise<AuthTokenResponse> {
  const { user, session } = await signIn(input.email, input.password);
  return { token: session.access_token, refreshToken: session.refresh_token, expiresAt: expiresAtMs(session), user };
}

/** Shared by admin/super-admin login: authenticate, then enforce scope server-side. */
async function loginWithRequiredScope(input: LoginInput, requiredScopes: AuthScope[]): Promise<AuthTokenResponse> {
  const { user, session, scopes } = await signIn(input.email, input.password);

  const hasRequiredScope = scopes.some((scope) => requiredScopes.includes(scope));
  if (!hasRequiredScope) {
    // Defensively revoke the session we just created — this account
    // authenticated successfully but is not permitted to use this surface.
    await getServiceRoleClient().auth.admin.signOut(session.access_token).catch(() => undefined);
    throw new AuthorizationError('This account does not have the required access level');
  }

  return { token: session.access_token, refreshToken: session.refresh_token, expiresAt: expiresAtMs(session), user };
}

export async function loginAdmin(input: LoginInput): Promise<AuthTokenResponse> {
  return loginWithRequiredScope(input, ['ADMIN', 'SUPER_ADMIN']);
}

export async function loginSuperAdmin(input: LoginInput): Promise<AuthTokenResponse> {
  return loginWithRequiredScope(input, ['SUPER_ADMIN']);
}

export async function logoutUser(accessToken: string): Promise<void> {
  // Admin API revocation requires the service-role client — this is the
  // documented, narrow exception: revoking one specific session by its
  // token, not a blanket elevated-privilege operation.
  const { error } = await getServiceRoleClient().auth.admin.signOut(accessToken);
  if (error) {
    throw new AppError('Failed to log out', 500, 'LOGOUT_FAILED');
  }
}

export async function refreshSession(input: RefreshInput): Promise<{ token: string; refreshToken: string; expiresAt: number }> {
  const anon = getAnonClient();
  const { data, error } = await anon.auth.refreshSession({ refresh_token: input.refreshToken });

  if (error || !data.session) {
    throw new AuthenticationError('Invalid or expired refresh token');
  }

  return {
    token: data.session.access_token,
    refreshToken: data.session.refresh_token,
    expiresAt: expiresAtMs(data.session),
  };
}

export async function requestPasswordReset(input: PasswordResetRequestInput): Promise<void> {
  // Always succeeds from the caller's perspective regardless of whether the
  // email exists — prevents user enumeration via response timing/content.
  await getAnonClient().auth.resetPasswordForEmail(input.email).catch(() => undefined);
}

export async function confirmPasswordReset(input: PasswordResetConfirmInput): Promise<void> {
  const anon = getAnonClient();
  const { data, error } = await anon.auth.verifyOtp({ token_hash: input.token, type: 'recovery' });

  if (error || !data.session) {
    throw new AppError('Invalid or expired password reset token', 400, 'INVALID_RESET_TOKEN');
  }

  const recoveredClient = getUserClient(data.session.access_token);
  const { error: updateError } = await recoveredClient.auth.updateUser({ password: input.newPassword });

  if (updateError) {
    throw new AppError('Failed to reset password', 500, 'PASSWORD_RESET_FAILED');
  }
}
