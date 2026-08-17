import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { MulterError } from 'multer';
import { AppError } from '../errors/AppError';
import { sendError } from '../utils/response';
import { logger } from '../utils/logger';
import { env } from '../config/env';

/** Centralized error handler. Must be registered last, after all routes. */
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    sendError(res, err.statusCode, err.message, err.code, err.details);
    return;
  }

  if (err instanceof ZodError) {
    sendError(res, 400, 'Validation failed', 'VALIDATION_ERROR', err.issues);
    return;
  }

  if (err instanceof MulterError) {
    sendError(res, 400, err.message, 'FILE_UPLOAD_ERROR');
    return;
  }

  // Anything else is unexpected — log full detail server-side, never leak
  // internals (stack traces, DB errors, infrastructure hints) to the client.
  logger.error('Unhandled error', {
    path: req.path,
    method: req.method,
    error: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error && !env.isProduction ? err.stack : undefined,
  });

  sendError(res, 500, 'An unexpected error occurred', 'INTERNAL_ERROR');
}

export function notFoundHandler(req: Request, res: Response): void {
  sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND');
}
