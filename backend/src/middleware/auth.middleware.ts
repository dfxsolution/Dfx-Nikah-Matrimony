import { NextFunction, Request, Response } from 'express';
import { getUserClient } from '../config/supabase';
import { AuthenticationError } from '../errors/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { getAdminActiveStatus, getScopesForUser } from '../repositories/role.repository';
import { getAccountStatus } from '../repositories/user.repository';

/**
 * Verifies the bearer token against Supabase Auth itself (getUser makes a
 * real call to GoTrue / validates the JWT signature+expiry — this is the
 * ONLY source of identity truth; nothing here trusts a client-supplied
 * user id or role). On success, attaches req.authUser with the caller's
 * scopes looked up from user_roles via THEIR OWN client (RLS-protected,
 * not service-role) — so authorization decisions are always based on what
 * the database actually says, never on request payload content.
 *
 * CHECKPOINT 4H: also checks users.account_status. Supabase Auth's own
 * session issuance (login/refresh) is NOT wired to this column (a real,
 * documented gap — a SUSPENDED/BANNED account can still complete a fresh
 * login and receive a valid JWT, see the Admin checkpoint report). This
 * check is what actually makes ADM.003's status change effective: even
 * with an already-valid JWT, a non-ACTIVE account is denied on its very
 * next request to ANY protected endpoint.
 */
export const requireAuth = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new AuthenticationError('Missing or malformed Authorization header');
  }

  const accessToken = header.slice('Bearer '.length).trim();
  if (!accessToken) {
    throw new AuthenticationError('Missing bearer token');
  }

  const userClient = getUserClient(accessToken);
  const { data, error } = await userClient.auth.getUser(accessToken);

  if (error || !data?.user) {
    throw new AuthenticationError('Invalid or expired token');
  }

  const accountStatus = await getAccountStatus(userClient, data.user.id);
  if (accountStatus && accountStatus !== 'ACTIVE') {
    throw new AuthenticationError('This account is no longer active');
  }

  let scopes = await getScopesForUser(userClient, data.user.id);

  // CHECKPOINT 4J: covers the gap explicitly called out in the Super Admin
  // instructions — "if existing authentication enforcement doesn't cover
  // admin account status, identify the gap" — rather than building a
  // second authentication system, this extends the SAME per-request check
  // already used for account_status (4H). A deactivated admin
  // (admin_users.is_active = false) is NOT denied outright — they may
  // still be a legitimate member — but their ADMIN/SUPER_ADMIN scopes are
  // stripped for this request, same as if they had never been an admin.
  // Their own admin_users row remains fully auditable/reversible (never
  // deleted), consistent with the "prefer lifecycle over hard delete" rule.
  if (scopes.includes('ADMIN') || scopes.includes('SUPER_ADMIN')) {
    const isActive = await getAdminActiveStatus(userClient, data.user.id);
    if (isActive === false) {
      scopes = scopes.filter((scope) => scope !== 'ADMIN' && scope !== 'SUPER_ADMIN');
    }
  }

  req.authUser = {
    id: data.user.id,
    email: data.user.email ?? '',
    accessToken,
    scopes,
  };

  next();
});
