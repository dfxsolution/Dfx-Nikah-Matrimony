import { NextFunction, Request, Response } from 'express';
import { AuthenticationError, AuthorizationError } from '../errors/AppError';
import { AuthScope } from '../modules/auth/auth.types';

/**
 * Restricts a route to one or more scopes. Must run after requireAuth.
 * Scopes come exclusively from req.authUser.scopes, which requireAuth
 * populated from the database (user_roles) — never from anything the
 * request body/query/headers could influence. This is what prevents a
 * member from self-promoting by sending {"scope":"ADMIN"} in a request.
 */
export function requireScope(...allowed: AuthScope[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      throw new AuthenticationError('Authentication required');
    }

    const hasScope = req.authUser.scopes.some((scope) => allowed.includes(scope));
    if (!hasScope) {
      throw new AuthorizationError(`Requires one of: ${allowed.join(', ')}`);
    }

    next();
  };
}
