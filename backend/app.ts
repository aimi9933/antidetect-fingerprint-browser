/**
 * Fastify Application
 * Backend API server for the antidetect fingerprint browser
 */

import Fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

// Import routes
import profileRoutes from './routes/profiles.js'
import proxyRoutes from './routes/proxies.js'
import groupRoutes from './routes/groups.js'
import taskRoutes from './routes/tasks.js'
import settingsRoutes from './routes/settings.js'

// Import database
import { initializeDatabase } from '../database/sqlite.js'

// Import logger
import { logger } from '../electron/utils/logger.js'

// Create Fastify instance
const app = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info'
  }
})

/**
 * Register plugins
 */
async function registerPlugins() {
  // CORS
  await app.register(cors, {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
  })

  // Helmet (security headers)
  await app.register(helmet, {
    contentSecurityPolicy: false
  })
}

/**
 * Register routes
 */
async function registerRoutes() {
  // Health check
  app.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() }
  })

  // API version prefix
  await app.register(profileRoutes, { prefix: '/api/v1/profiles' })
  await app.register(proxyRoutes, { prefix: '/api/v1/proxies' })
  await app.register(groupRoutes, { prefix: '/api/v1/groups' })
  await app.register(taskRoutes, { prefix: '/api/v1/tasks' })
  await app.register(settingsRoutes, { prefix: '/api/v1/settings' })

  // API info
  app.get('/api/v1', async () => {
    return {
      name: 'Antidetect Browser API',
      version: '1.0.0',
      endpoints: {
        profiles: '/api/v1/profiles',
        proxies: '/api/v1/proxies',
        groups: '/api/v1/groups',
        tasks: '/api/v1/tasks',
        settings: '/api/v1/settings'
      }
    }
  })
}

/**
 * Error handler
 */
function setupErrorHandler() {
  app.setErrorHandler((error, request, reply) => {
    app.log.error(error)

    reply.status(error.statusCode || 500).send({
      success: false,
      error: {
        code: error.code || 'INTERNAL_ERROR',
        message: error.message || 'Internal Server Error'
      }
    })
  })

  // Not found handler
  app.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Route ${request.method} ${request.url} not found`
      }
    })
  })
}

/**
 * Start the server
 */
async function start() {
  try {
    // Initialize database
    initializeDatabase()
    logger.info('Database initialized')

    // Setup plugins and routes
    await registerPlugins()
    await registerRoutes()
    setupErrorHandler()

    // Start listening
    const host = process.env.HOST || '0.0.0.0'
    const port = parseInt(process.env.PORT || '3000', 10)

    await app.listen({ port, host })

    logger.info(`Server listening on ${host}:${port}`)
  } catch (error) {
    app.log.error(error)
    process.exit(1)
  }
}

// Export for testing
export { app, start }

// Start server if this is the main module
start()
