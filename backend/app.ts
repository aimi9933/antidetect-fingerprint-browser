import Fastify, { FastifyInstance } from 'fastify';
import { config } from './utils/config.js';

/**
 * Fastify application factory
 */
export async function createApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: config.getLogLevel(),
    },
  });

  // Register plugins and routes
  await registerPlugins(app);
  await registerRoutes(app);

  // Health check endpoint
  app.get('/health', async () => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  });

  return app;
}

/**
 * Register Fastify plugins
 */
async function registerPlugins(app: FastifyInstance): Promise<void> {
  // CORS support
  await app.register(import('@fastify/cors'), {
    origin: true,
  });

  // JSON body parsing
  await app.register(import('@fastify/formbody'));
}

/**
 * Register API routes
 */
async function registerRoutes(app: FastifyInstance): Promise<void> {
  // API prefix
  const apiPrefix = '/api/v1';

  // Routes will be registered here in future iterations
  app.register(async (fastify) => {
    fastify.get('/', async () => {
      return { message: 'Anti-Detect Fingerprint Browser API' };
    });
  }, { prefix: apiPrefix });
}

/**
 * Start the Fastify server
 */
export async function startServer(): Promise<void> {
  const app = await createApp();

  const port = parseInt(process.env.PORT || '3000', 10);
  const host = process.env.HOST || '127.0.0.1';

  try {
    await app.listen({ port, host });
    console.log(`Server is running on http://${host}:${port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

// Start server if this file is run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer();
}
