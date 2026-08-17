import swaggerJSDoc from 'swagger-jsdoc';
import path from 'path';
import { env } from '../config/env';

const definition: swaggerJSDoc.OAS3Definition = {
  openapi: '3.0.3',
  info: {
    title: 'DFX Nikah Matrimony Platform API',
    version: '0.1.0',
    description:
      'Versioned REST API backing the DFX Nikah web, mobile, admin, and super-admin clients. Checkpoint 4A scope: backend foundation + authentication only.',
  },
  servers: [{ url: `/api/${env.apiVersion}`, description: 'Current version' }],
  tags: [
    { name: 'Health', description: 'Liveness/readiness' },
    { name: 'Auth', description: 'Authentication — backed entirely by Supabase Auth' },
    { name: 'Profile', description: 'Own/public profile, section updates, photo management' },
    { name: 'Matching', description: 'Discovery feed, recommendations, profile detail' },
    { name: 'Interests', description: 'Send/accept/reject/withdraw interests, shortlist, relationship status' },
    { name: 'Messaging', description: 'Conversations and messages — REST + polling (Phase 1; Realtime is Phase 2)' },
    { name: 'Notifications', description: 'In-app notifications emitted by backend business events (read-only to clients)' },
    { name: 'Verification', description: 'Identity verification submission and admin review (high-sensitivity)' },
    { name: 'Subscriptions', description: 'Plans, current subscription, upgrade, cancellation — no payment gateway integration yet' },
    { name: 'Admin', description: 'Member management, read-only transactions, audit logs — reuses the Verification module for verification review, does not duplicate it' },
    { name: 'Payments', description: 'Razorpay order creation, payment confirmation, and webhook — subscription activation is only ever backend/payment-verified, never client-asserted' },
    { name: 'Super Admin', description: 'Platform stats, admin-account lifecycle, feature flags, business settings — SUPER_ADMIN only, RBAC-based (no granular per-role permission system)' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      AuthUser: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string' },
          roles: { type: 'array', items: { type: 'string', enum: ['MEMBER', 'ADMIN', 'SUPER_ADMIN'] } },
          isVerified: { type: 'boolean' },
        },
      },
      AuthTokenResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          message: { type: 'string' },
          data: {
            type: 'object',
            properties: {
              token: { type: 'string' },
              refreshToken: { type: 'string' },
              expiresAt: { type: 'number' },
              user: { $ref: '#/components/schemas/AuthUser' },
            },
          },
        },
      },
      ApiError: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          code: { type: 'string' },
        },
      },
    },
  },
};

// swagger-jsdoc resolves `apis` globs with the `glob` package, which expects
// forward slashes — on Windows, path.join() produces backslashes and the
// glob silently matches nothing. Normalize explicitly.
function toGlob(...segments: string[]): string {
  return path.join(...segments).split(path.sep).join('/');
}

export const swaggerSpec = swaggerJSDoc({
  definition,
  apis: [
    toGlob(__dirname, '../modules/**/*.routes.ts'),
    toGlob(__dirname, '../modules/**/*.routes.js'),
  ],
});
