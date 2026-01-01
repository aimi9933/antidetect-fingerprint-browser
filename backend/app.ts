import Fastify from 'fastify';
import { logger } from '../electron/utils/logger.js';

const fastify = Fastify({
  logger: false,
});

fastify.get('/', async (request, reply) => {
  return {
    message: 'AntiDetect Fingerprint Browser API',
    version: '0.1.0',
    status: 'running',
  };
});

fastify.get('/health', async (request, reply) => {
  return {
    status: 'healthy',
    timestamp: new Date().toISOString(),
  };
});

export async function startServer(): Promise<void> {
  try {
    const port = Number(process.env.API_PORT) || 3000;
    const host = process.env.API_HOST || '0.0.0.0';

    await fastify.listen({ port, host });
    logger.info(`Server is listening on ${host}:${port}`);
  } catch (err) {
    logger.error('Failed to start server', err);
    process.exit(1);
  }
}

export default fastify;
