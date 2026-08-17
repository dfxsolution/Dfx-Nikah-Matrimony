import { createApp } from './app';
import { env } from './config/env';
import { logger } from './utils/logger';

const app = createApp();

app.listen(env.port, () => {
  logger.info(`DFX Nikah backend listening on port ${env.port}`, {
    env: env.nodeEnv,
    apiBase: `/api/${env.apiVersion}`,
    docs: '/api/docs',
  });
});
