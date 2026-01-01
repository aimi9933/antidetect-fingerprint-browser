import Fastify from 'fastify';
import logger from './utils/logger';

const fastify = Fastify({
  logger: true
});

// Basic route
fastify.get('/health', async (request, reply) => {
  return { status: 'ok' };
});

export async function startBackend() {
  try {
    const port = parseInt(process.env.PORT || '3000');
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Backend server listening on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

export default fastify;
