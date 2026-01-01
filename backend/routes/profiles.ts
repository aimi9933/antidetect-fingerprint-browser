/**
 * Profile Routes
 * API endpoints for managing browser profiles
 */

import { FastifyPluginAsync } from 'fastify'
import { getDatabase } from '../../database/sqlite.js'
import type { Profile, CreateProfileInput, UpdateProfileInput } from '../../src/types/index.js'

const routes: FastifyPluginAsync = async (fastify) => {
  const db = getDatabase()

  // List all profiles
  fastify.get<{
    Querystring: {
      page?: string
      pageSize?: string
      status?: string
      groupId?: string
      search?: string
    }
  }>('/', async (request) => {
    const { page, pageSize, status, groupId, search } = request.query
    
    const pageNum = parseInt(page || '1', 10)
    const pageSizeNum = parseInt(pageSize || '20', 10)
    const offset = (pageNum - 1) * pageSizeNum

    let whereClause = 'WHERE 1=1'
    const params: unknown[] = []

    if (status) {
      whereClause += ' AND status = ?'
      params.push(status)
    }

    if (groupId) {
      whereClause += ' AND group_id = ?'
      params.push(groupId)
    }

    if (search) {
      whereClause += ' AND name LIKE ?'
      params.push(`%${search}%`)
    }

    // Get total count
    const countResult = db.get<{ count: number }>(
      `SELECT COUNT(*) as count FROM profiles ${whereClause}`,
      params
    )
    const total = countResult.data?.count || 0

    // Get profiles
    const result = db.query<Profile>(
      `SELECT * FROM profiles ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, pageSizeNum, offset]
    )

    return {
      success: true,
      data: {
        profiles: result.data || [],
        total,
        page: pageNum,
        pageSize: pageSizeNum,
        totalPages: Math.ceil(total / pageSizeNum)
      }
    }
  })

  // Get single profile
  fastify.get<{ Params: { id: string } }>('/:id', async (request) => {
    const result = db.get<Profile>(
      `SELECT * FROM profiles WHERE id = ?`,
      [request.params.id]
    )

    if (result.data) {
      return { success: true, data: result.data }
    }

    return { success: false, error: { code: 'NOT_FOUND', message: 'Profile not found' } }
  })

  // Create profile
  fastify.post<{ Body: CreateProfileInput }>('/', async (request) => {
    const { v4: uuidv4 } = await import('uuid')
    const id = uuidv4()
    const timestamp = new Date().toISOString()
    const fingerprint = JSON.stringify(request.body.fingerprint || {})
    const proxy = JSON.stringify(request.body.proxy || {})
    const userDataDir = `./app-data/profiles/${id}`

    try {
      db.run(
        `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, group_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, request.body.name, fingerprint, proxy, userDataDir, request.body.groupId || null, timestamp, timestamp]
      )

      return {
        success: true,
        data: {
          id,
          name: request.body.name,
          fingerprint: request.body.fingerprint,
          proxy: request.body.proxy,
          userDataDir,
          status: 'idle',
          createdAt: timestamp,
          updatedAt: timestamp
        }
      }
    } catch (error: unknown) {
      const sqliteError = error as { code?: string }
      if (sqliteError.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return { success: false, error: { code: 'CONFLICT', message: 'Profile name already exists' } }
      }
      throw error
    }
  })

  // Update profile
  fastify.put<{ Params: { id: string }; Body: UpdateProfileInput }>('/:id', async (request) => {
    const updates: string[] = []
    const params: unknown[] = []

    if (request.body.name !== undefined) {
      updates.push('name = ?')
      params.push(request.body.name)
    }
    if (request.body.fingerprint !== undefined) {
      updates.push('fingerprint = ?')
      params.push(JSON.stringify(request.body.fingerprint))
    }
    if (request.body.proxy !== undefined) {
      updates.push('proxy = ?')
      params.push(JSON.stringify(request.body.proxy))
    }
    if (request.body.status !== undefined) {
      updates.push('status = ?')
      params.push(request.body.status)
    }
    if (request.body.groupId !== undefined) {
      updates.push('group_id = ?')
      params.push(request.body.groupId)
    }

    if (updates.length === 0) {
      return { success: false, error: { code: 'VALIDATION_ERROR', message: 'No updates provided' } }
    }

    updates.push('updated_at = ?')
    params.push(new Date().toISOString())
    params.push(request.params.id)

    db.run(
      `UPDATE profiles SET ${updates.join(', ')} WHERE id = ?`,
      params
    )

    return { success: true }
  })

  // Delete profile
  fastify.delete<{ Params: { id: string } }>('/:id', async (request) => {
    // Delete associated browser instances
    db.run('DELETE FROM browser_instances WHERE profile_id = ?', [request.params.id])
    
    // Delete profile
    db.run('DELETE FROM profiles WHERE id = ?', [request.params.id])

    return { success: true }
  })

  // Start profile (browser)
  fastify.post<{ Params: { id: string }; Body: { headless?: boolean } }>('/:id/start', async (request) => {
    // TODO: Implement actual browser launch
    const timestamp = new Date().toISOString()

    // Update profile status
    db.run(
      `UPDATE profiles SET status = 'running', updated_at = ? WHERE id = ?`,
      [timestamp, request.params.id]
    )

    // Create browser instance
    const { v4: uuidv4 } = await import('uuid')
    const instanceId = uuidv4()

    db.run(
      `INSERT INTO browser_instances (id, profile_id, status, started_at, created_at)
       VALUES (?, ?, 'running', ?, ?)`,
      [instanceId, request.params.id, timestamp, timestamp]
    )

    return {
      success: true,
      data: {
        instanceId,
        profileId: request.params.id,
        status: 'running',
        port: 0,
        pid: 0
      }
    }
  })

  // Stop profile (browser)
  fastify.post<{ Params: { id: string } }>('/:id/stop', async (request) => {
    const timestamp = new Date().toISOString()

    // Update profile status
    db.run(
      `UPDATE profiles SET status = 'idle', updated_at = ? WHERE id = ?`,
      [timestamp, request.params.id]
    )

    // Update browser instance
    db.run(
      `UPDATE browser_instances SET status = 'closed', closed_at = ? WHERE profile_id = ? AND status = 'running'`,
      [timestamp, request.params.id]
    )

    return { success: true }
  })

  // Duplicate profile
  fastify.post<{ Params: { id: string } }>('/:id/duplicate', async (request) => {
    const { v4: uuidv4 } = await import('uuid')
    const original = db.get<Profile>(
      `SELECT * FROM profiles WHERE id = ?`,
      [request.params.id]
    )

    if (!original.data) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Profile not found' } }
    }

    const newId = uuidv4()
    const timestamp = new Date().toISOString()

    db.run(
      `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, group_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newId,
        `${original.data.name}_copy`,
        original.data.fingerprint,
        original.data.proxy,
        `./app-data/profiles/${newId}`,
        original.data.groupId,
        timestamp,
        timestamp
      ]
    )

    return {
      success: true,
      data: { id: newId, name: `${original.data.name}_copy` }
    }
  })
}

export default routes
