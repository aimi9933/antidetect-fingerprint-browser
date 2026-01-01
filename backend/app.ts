/**
 * Backend Fastify application
 * This will be used for API endpoints (to be fully implemented in a future task)
 */

import Fastify, { FastifyInstance } from 'fastify';
import { getConfigManager } from '../electron/utils/config.js';
import { getLogger } from '../electron/utils/logger.js';

export async function createApp(): Promise<FastifyInstance> {
  const config = getConfigManager();
  const logger = getLogger();

  const fastify = Fastify({
    logger: {
      level: config.getLogLevel()
    }
  });

  // Health check endpoint
  fastify.get('/health', async (request, reply) => {
    return {
      status: 'ok',
      version: config.getAppVersion(),
      timestamp: new Date().toISOString()
    };
  });

  // 404 handler
  fastify.setNotFoundHandler(async (request, reply) => {
    reply.status(404).send({
      error: 'Not Found',
      message: 'Route not found',
      path: request.url
    });
  });

  // Global error handler
  fastify.setErrorHandler(async (error, request, reply) => {
    logger.error('Request error', { error, path: request.url });

    reply.status(error.statusCode || 500).send({
      error: error.name || 'Internal Server Error',
      message: error.message || 'An unexpected error occurred'
    });
  });

  logger.info('Fastify application created');

  return fastify;
}

/**
 * Start the backend server
 */
export async function startServer(port: number = 3000): Promise<void> {
  try {
    const app = await createApp();
    await app.listen({ port, host: '0.0.0.0' });
    console.log(`Server listening on http://localhost:${port}`);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

// Start server if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer();
}
