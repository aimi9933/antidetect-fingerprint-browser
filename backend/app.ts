import Fastify from 'fastify';
import { config } from '../electron/utils/config';

const fastify = Fastify({
  logger: true
});

fastify.get('/health', async (request, reply) => {
  return { status: 'ok' };
});

export const startBackend = async () => {
  try {
    const port = parseInt(new URL(config.apiBaseUrl).port) || 3000;
    await fastify.listen({ port, host: '0.0.0.0' });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};
