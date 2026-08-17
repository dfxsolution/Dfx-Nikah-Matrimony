import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import * as authService from './auth.service';
import { AuthenticationError } from '../../errors/AppError';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);
  sendSuccess(res, 'Account created successfully', result, 201);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.loginUser(req.body);
  sendSuccess(res, 'Login successful', result);
});

export const adminLogin = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.loginAdmin(req.body);
  sendSuccess(res, 'Admin login successful', result);
});

export const superAdminLogin = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.loginSuperAdmin(req.body);
  sendSuccess(res, 'Super admin login successful', result);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (!req.authUser) {
    throw new AuthenticationError();
  }
  await authService.logoutUser(req.authUser.accessToken);
  sendSuccess(res, 'Logged out successfully', { success: true });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.refreshSession(req.body);
  sendSuccess(res, 'Token refreshed', result);
});

export const session = asyncHandler(async (req: Request, res: Response) => {
  if (!req.authUser) {
    throw new AuthenticationError();
  }
  sendSuccess(res, 'Session is valid', {
    isAuthenticated: true,
    user: { id: req.authUser.id, email: req.authUser.email, roles: req.authUser.scopes },
  });
});

export const passwordResetRequest = asyncHandler(async (req: Request, res: Response) => {
  await authService.requestPasswordReset(req.body);
  sendSuccess(res, 'If that email exists, a password reset link has been sent', { success: true });
});

export const passwordResetConfirm = asyncHandler(async (req: Request, res: Response) => {
  await authService.confirmPasswordReset(req.body);
  sendSuccess(res, 'Password has been reset', { success: true });
});
