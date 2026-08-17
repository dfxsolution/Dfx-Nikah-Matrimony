import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { healthRouter } from './modules/health/health.routes';
import { adminAuthRouter, authRouter, superAdminAuthRouter } from './modules/auth/auth.routes';
import { profileRouter } from './modules/profile/profile.routes';
import { matchingRouter } from './modules/matching/matching.routes';
import { interestsRouter, relationshipsRouter } from './modules/interests/interests.routes';
import { messagingRouter } from './modules/messaging/messaging.routes';
import { notificationsRouter } from './modules/notifications/notification.routes';
import { adminVerificationRouter, verificationRouter } from './modules/verification/verification.routes';
import { subscriptionRouter } from './modules/subscription/subscription.routes';
import { adminRouter } from './modules/admin/admin.routes';
import { paymentRouter, paymentWebhookRouter } from './modules/payment/payment.routes';
import { superAdminRouter } from './modules/super-admin/super-admin.routes';
import { swaggerSpec } from './docs/swagger';

export function createApp(): Express {
  const app = express();

  // Security headers. Disable CSP here — this is an API, not a page host;
  // a restrictive default CSP mainly interferes with the Swagger UI below.
  app.use(helmet({ contentSecurityPolicy: false }));

  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    }),
  );

  // `verify` stashes the exact raw bytes on req.rawBody for every request —
  // needed ONLY by the Razorpay webhook route (HMAC signature verification
  // must run against the original bytes Razorpay signed, not a re-serialized
  // parsed body). Harmless, cheap overhead for every other route.
  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
      },
    }),
  );
  app.use(requestLogger);

  // Coarse rate limiting on auth endpoints specifically — credential
  // stuffing / brute-force protection. Applied narrowly, not globally, so
  // it doesn't throttle legitimate high-frequency read traffic later.
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: env.isTest ? 10_000 : 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later', code: 'RATE_LIMITED' },
  });

  const apiBase = `/api/${env.apiVersion}`;

  app.use(apiBase, healthRouter);
  app.use(`${apiBase}/auth`, authLimiter, authRouter);
  app.use(`${apiBase}/admin/auth`, authLimiter, adminAuthRouter);
  app.use(`${apiBase}/super-admin/auth`, authLimiter, superAdminAuthRouter);
  app.use(`${apiBase}/profile`, profileRouter);
  app.use(`${apiBase}/matches`, matchingRouter);
  app.use(`${apiBase}/interests`, interestsRouter);
  app.use(`${apiBase}/relationships`, relationshipsRouter);
  app.use(`${apiBase}/messages`, messagingRouter);
  app.use(`${apiBase}/notifications`, notificationsRouter);
  app.use(`${apiBase}/verification`, verificationRouter);
  app.use(`${apiBase}/admin/verification`, adminVerificationRouter);
  app.use(`${apiBase}/subscriptions`, subscriptionRouter);
  // Mounted AFTER /admin/verification (already registered above) — Express
  // matches the more specific prefix first, so /admin/verification/* still
  // routes to the Verification module, never shadowed by this generic
  // /admin router. adminRouter itself defines no /verification/* paths,
  // by design (instruction: do not duplicate Verification's business logic).
  app.use(`${apiBase}/admin`, adminRouter);
  app.use(`${apiBase}/payments`, paymentRouter);
  app.use(`${apiBase}/payments/webhook`, paymentWebhookRouter);
  // /super-admin/auth (login) is already mounted above, more specifically —
  // registered first, so it still resolves there, never shadowed by this.
  app.use(`${apiBase}/super-admin`, superAdminRouter);

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.get('/api/docs.json', (_req, res) => res.json(swaggerSpec));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
