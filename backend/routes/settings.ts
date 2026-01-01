/**
 * Settings Routes
 * API endpoints for managing application settings
 */

import { FastifyPluginAsync } from 'fastify'
import { getDatabase } from '../../database/sqlite.js'

const routes: FastifyPluginAsync = async (fastify) => {
  const db = getDatabase()

  // Get all settings
  fastify.get('/', async () => {
    const result = db.query<{ key: string; value: string }>(
      `SELECT * FROM settings ORDER BY key`
    )

    const settings: Record<string, unknown> = {}
    for (const row of (result.data || [])) {
      try {
        settings[row.key] = JSON.parse(row.value)
      } catch {
        settings[row.key] = row.value
      }
    }

    return {
      success: true,
      data: settings
    }
  })

  // Get single setting
  fastify.get<{ Params: { key: string } }>('/:key', async (request) => {
    const result = db.get<{ value: string }>(
      `SELECT value FROM settings WHERE key = ?`,
      [request.params.key]
    )

    if (result.data) {
      try {
        return { success: true, data: JSON.parse(result.data.value) }
      } catch {
        return { success: true, data: result.data.value }
      }
    }

    return { success: false, error: { code: 'NOT_FOUND', message: 'Setting not found' } }
  })

  // Set setting
  fastify.put<{ Params: { key: string }; Body: unknown }>('/:key', async (request) => {
    const value = typeof request.body === 'string' 
      ? request.body 
      : JSON.stringify(request.body)
    const timestamp = new Date().toISOString()

    db.run(
      `INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)`,
      [request.params.key, value, timestamp]
    )

    return { success: true }
  })

  // Delete setting
  fastify.delete<{ Params: { key: string } }>('/:key', async (request) => {
    db.run('DELETE FROM settings WHERE key = ?', [request.params.key])

    return { success: true }
  })

  // Get default settings
  fastify.get('/defaults', async () => {
    return {
      success: true,
      data: {
        theme: 'dark',
        language: 'en',
        startupPage: 'dashboard',
        defaultHeadless: false,
        defaultDevTools: false,
        defaultWidth: 1280,
        defaultHeight: 800,
        autoVerifyProxies: true,
        proxyVerifyTimeout: 10000,
        autoStart: false,
        minimizeToTray: true,
        closeToTray: false,
        debugMode: false,
        logLevel: 'info',
        maxConcurrentBrowsers: 5
      }
    }
  })
}

export default routes
