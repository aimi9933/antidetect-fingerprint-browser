/**
 * Proxy Routes
 * API endpoints for managing proxies
 */

import { FastifyPluginAsync } from 'fastify'
import { getDatabase } from '../../database/sqlite.js'
import { Proxy, CreateProxyInput, UpdateProxyInput } from '../../src/types/index.js'

const routes: FastifyPluginAsync = async (fastify) => {
  const db = getDatabase()

  // List all proxies
  fastify.get<{
    Querystring: {
      page?: string
      pageSize?: string
      protocol?: string
      isAlive?: string
      search?: string
    }
  }>('/', async (request) => {
    const { page, pageSize, protocol, isAlive, search } = request.query
    
    const pageNum = parseInt(page || '1', 10)
    const pageSizeNum = parseInt(pageSize || '20', 10)
    const offset = (pageNum - 1) * pageSizeNum

    let whereClause = 'WHERE 1=1'
    const params: unknown[] = []

    if (protocol) {
      whereClause += ' AND protocol = ?'
      params.push(protocol)
    }

    if (isAlive !== undefined) {
      whereClause += ' AND is_alive = ?'
      params.push(isAlive === 'true' ? 1 : 0)
    }

    if (search) {
      whereClause += ' AND (host LIKE ? OR username LIKE ?)'
      params.push(`%${search}%`, `%${search}%`)
    }

    // Get total count
    const countResult = db.get<{ count: number }>(
      `SELECT COUNT(*) as count FROM proxies ${whereClause}`,
      params
    )
    const total = countResult.data?.count || 0

    // Get proxies
    const result = db.query<Proxy>(
      `SELECT * FROM proxies ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, pageSizeNum, offset]
    )

    return {
      success: true,
      data: {
        proxies: result.data || [],
        total,
        page: pageNum,
        pageSize: pageSizeNum,
        totalPages: Math.ceil(total / pageSizeNum)
      }
    }
  })

  // Get single proxy
  fastify.get<{ Params: { id: string } }>('/:id', async (request) => {
    const result = db.get<Proxy>(
      `SELECT * FROM proxies WHERE id = ?`,
      [request.params.id]
    )

    if (result.data) {
      return { success: true, data: result.data }
    }

    return { success: false, error: { code: 'NOT_FOUND', message: 'Proxy not found' } }
  })

  // Create proxy
  fastify.post<{ Body: CreateProxyInput }>('/', async (request) => {
    const { v4: uuidv4 } = await import('uuid')
    const id = uuidv4()
    const timestamp = new Date().toISOString()

    try {
      db.run(
        `INSERT INTO proxies (id, protocol, host, port, username, password, is_alive, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [
          id,
          request.body.protocol,
          request.body.host,
          request.body.port,
          request.body.username || null,
          request.body.password || null,
          timestamp,
          timestamp
        ]
      )

      return {
        success: true,
        data: {
          id,
          protocol: request.body.protocol,
          host: request.body.host,
          port: request.body.port,
          username: request.body.username,
          isAlive: true,
          createdAt: timestamp,
          updatedAt: timestamp
        }
      }
    } catch (error) {
      return { success: false, error: { code: 'DATABASE_ERROR', message: (error as Error).message } }
    }
  })

  // Update proxy
  fastify.put<{ Params: { id: string }; Body: UpdateProxyInput }>('/:id', async (request) => {
    const updates: string[] = []
    const params: unknown[] = []

    if (request.body.protocol !== undefined) {
      updates.push('protocol = ?')
      params.push(request.body.protocol)
    }
    if (request.body.host !== undefined) {
      updates.push('host = ?')
      params.push(request.body.host)
    }
    if (request.body.port !== undefined) {
      updates.push('port = ?')
      params.push(request.body.port)
    }
    if (request.body.username !== undefined) {
      updates.push('username = ?')
      params.push(request.body.username)
    }
    if (request.body.password !== undefined) {
      updates.push('password = ?')
      params.push(request.body.password)
    }

    if (updates.length === 0) {
      return { success: false, error: { code: 'VALIDATION_ERROR', message: 'No updates provided' } }
    }

    updates.push('updated_at = ?')
    params.push(new Date().toISOString())
    params.push(request.params.id)

    db.run(
      `UPDATE proxies SET ${updates.join(', ')} WHERE id = ?`,
      params
    )

    return { success: true }
  })

  // Delete proxy
  fastify.delete<{ Params: { id: string } }>('/:id', async (request) => {
    db.run('DELETE FROM proxies WHERE id = ?', [request.params.id])

    return { success: true }
  })

  // Verify proxy
  fastify.post<{ Params: { id: string } }>('/:id/verify', async (request) => {
    // TODO: Implement actual proxy verification
    const timestamp = new Date().toISOString()

    db.run(
      `UPDATE proxies SET is_alive = 1, last_tested_at = ?, failure_count = 0, updated_at = ? WHERE id = ?`,
      [timestamp, timestamp, request.params.id]
    )

    return { success: true, data: { isAlive: true } }
  })

  // Batch verify proxies
  fastify.post<{ Body: { ids: string[] } }>('/batch/verify', async (request) => {
    const { ids } = request.body
    const timestamp = new Date().toISOString()

    for (const id of ids) {
      db.run(
        `UPDATE proxies SET is_alive = 1, last_tested_at = ?, failure_count = 0, updated_at = ? WHERE id = ?`,
        [timestamp, timestamp, id]
      )
    }

    return { success: true, data: { verified: ids.length } }
  })

  // Get proxy statistics
  fastify.get('/stats', async () => {
    const totalResult = db.get<{ count: number }>('SELECT COUNT(*) as count FROM proxies')
    const aliveResult = db.get<{ count: number }>('SELECT COUNT(*) as count FROM proxies WHERE is_alive = 1')
    const deadResult = db.get<{ count: number }>('SELECT COUNT(*) as count FROM proxies WHERE is_alive = 0')

    return {
      success: true,
      data: {
        total: totalResult.data?.count || 0,
        alive: aliveResult.data?.count || 0,
        dead: deadResult.data?.count || 0
      }
    }
  })
}

export default routes
