import { Response } from 'express';

/**
 * Standardized API response envelope, used for every endpoint. Keeping this
 * identical for success and error responses means every client (web,
 * mobile, admin, super-admin) can rely on a single parsing shape.
 */
export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data?: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code: string;
  details?: unknown;
}

export function sendSuccess<T>(res: Response, message: string, data?: T, statusCode = 200): Response {
  const body: ApiSuccessResponse<T> = { success: true, message, ...(data !== undefined ? { data } : {}) };
  return res.status(statusCode).json(body);
}

export function sendError(res: Response, statusCode: number, message: string, code: string, details?: unknown): Response {
  const body: ApiErrorResponse = { success: false, message, code, ...(details !== undefined ? { details } : {}) };
  return res.status(statusCode).json(body);
}
