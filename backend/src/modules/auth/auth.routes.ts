import { Router } from 'express';
import * as controller from './auth.controller';
import { requireAuth } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validate';
import {
  loginSchema,
  passwordResetConfirmSchema,
  passwordResetRequestSchema,
  refreshSchema,
  registerSchema,
} from './auth.validation';

export const authRouter = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new member account
 *     description: Creates a Supabase Auth user and assigns the initial MEMBER role. No custom password hashing — Supabase Auth owns credentials entirely.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, firstName, lastName]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string, minLength: 8 }
 *               firstName: { type: string }
 *               lastName: { type: string }
 *     responses:
 *       201:
 *         description: Account created, session issued
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AuthTokenResponse' }
 *       202:
 *         description: Account created, email confirmation required before a session can be issued
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email already registered
 */
authRouter.post('/register', validateBody(registerSchema), controller.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in a member
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AuthTokenResponse' }
 *       401:
 *         description: Invalid credentials
 */
authRouter.post('/login', validateBody(loginSchema), controller.login);

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Log out the current session
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Logged out successfully }
 *       401: { description: Missing or invalid token }
 */
authRouter.post('/logout', requireAuth, controller.logout);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Exchange a refresh token for a new access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200: { description: New token issued }
 *       401: { description: Invalid or expired refresh token }
 */
authRouter.post('/refresh', validateBody(refreshSchema), controller.refresh);

/**
 * @openapi
 * /auth/session:
 *   get:
 *     tags: [Auth]
 *     summary: Verify the current session
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Session is valid }
 *       401: { description: Missing or invalid token }
 */
authRouter.get('/session', requireAuth, controller.session);

/**
 * @openapi
 * /auth/password-reset/request:
 *   post:
 *     tags: [Auth]
 *     summary: Request a password reset email
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email }
 *     responses:
 *       200: { description: Always returns success to avoid user enumeration }
 */
authRouter.post('/password-reset/request', validateBody(passwordResetRequestSchema), controller.passwordResetRequest);

/**
 * @openapi
 * /auth/password-reset/confirm:
 *   post:
 *     tags: [Auth]
 *     summary: Confirm a password reset using the emailed token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, newPassword]
 *             properties:
 *               token: { type: string }
 *               newPassword: { type: string, minLength: 8 }
 *     responses:
 *       200: { description: Password reset successfully }
 *       400: { description: Invalid or expired token }
 */
authRouter.post('/password-reset/confirm', validateBody(passwordResetConfirmSchema), controller.passwordResetConfirm);

/** Separate routers mounted at /admin/auth and /super-admin/auth in app.ts. */
export const adminAuthRouter = Router();

/**
 * @openapi
 * /admin/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in an admin (rejects accounts without ADMIN/SUPER_ADMIN scope)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200: { description: Admin login successful }
 *       401: { description: Invalid credentials }
 *       403: { description: Account lacks admin access }
 */
adminAuthRouter.post('/login', validateBody(loginSchema), controller.adminLogin);

export const superAdminAuthRouter = Router();

/**
 * @openapi
 * /super-admin/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in a super admin (rejects accounts without SUPER_ADMIN scope)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200: { description: Super admin login successful }
 *       401: { description: Invalid credentials }
 *       403: { description: Account lacks super-admin access }
 */
superAdminAuthRouter.post('/login', validateBody(loginSchema), controller.superAdminLogin);
