import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

/** Validates+replaces req.body with the parsed result. ZodError is handled centrally. */
export function validateBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    req.body = schema.parse(req.body);
    next();
  };
}
