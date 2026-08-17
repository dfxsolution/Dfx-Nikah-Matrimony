import morgan from 'morgan';
import { env } from '../config/env';

/** Dev-friendly request logging; skipped entirely in tests to keep output clean. */
export const requestLogger = morgan(env.isProduction ? 'combined' : 'dev', {
  skip: () => env.isTest,
});
