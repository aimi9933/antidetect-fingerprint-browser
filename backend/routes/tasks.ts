/**
 * Task Routes
 * API endpoints for managing automation tasks
 */

import { FastifyPluginAsync } from 'fastify'
import { getDatabase } from '../../database/sqlite.js'
import { Task, TaskStatus, CreateTaskInput, UpdateTaskInput } from '../../src/types/index.js'

const routes: FastifyPluginAsync = async (fastify) => {
  const db = getDatabase()

  // List all tasks
  fastify.get<{
    Querystring: {
      page?: string
      pageSize?: string
      status?: string
      profileId?: string
    }
  }>('/', async (request) => {
    const { page, pageSize, status, profileId } = request.query
    
    const pageNum = parseInt(page || '1', 10)
    const pageSizeNum = parseInt(pageSize || '20', 10)
    const offset = (pageNum - 1) * pageSizeNum

    let whereClause = 'WHERE 1=1'
    const params: unknown[] = []

    if (status) {
      whereClause += ' AND status = ?'
      params.push(status)
    }

    if (profileId) {
      whereClause += ' AND profile_id = ?'
      params.push(profileId)
    }

    // Get total count
    const countResult = db.get<{ count: number }>(
      `SELECT COUNT(*) as count FROM tasks ${whereClause}`,
      params
    )
    const total = countResult.data?.count || 0

    // Get tasks
    const result = db.query<Task>(
      `SELECT * FROM tasks ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, pageSizeNum, offset]
    )

    return {
      success: true,
      data: {
        tasks: result.data || [],
        total,
        page: pageNum,
        pageSize: pageSizeNum,
        totalPages: Math.ceil(total / pageSizeNum)
      }
    }
  })

  // Get single task
  fastify.get<{ Params: { id: string } }>('/:id', async (request) => {
    const result = db.get<Task>(
      `SELECT * FROM tasks WHERE id = ?`,
      [request.params.id]
    )

    if (result.data) {
      return { success: true, data: result.data }
    }

    return { success: false, error: { code: 'NOT_FOUND', message: 'Task not found' } }
  })

  // Create task
  fastify.post<{ Body: CreateTaskInput }>('/', async (request) => {
    const { v4: uuidv4 } = await import('uuid')
    const id = uuidv4()
    const timestamp = new Date().toISOString()

    try {
      db.run(
        `INSERT INTO tasks (id, name, description, profile_id, script, schedule, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
        [
          id,
          request.body.name,
          request.body.description || null,
          request.body.profileId || null,
          request.body.script || null,
          request.body.schedule || null,
          timestamp,
          timestamp
        ]
      )

      return {
        success: true,
        data: {
          id,
          name: request.body.name,
          description: request.body.description,
          profileId: request.body.profileId,
          script: request.body.script,
          schedule: request.body.schedule,
          status: 'pending',
          createdAt: timestamp,
          updatedAt: timestamp
        }
      }
    } catch (error) {
      return { success: false, error: { code: 'DATABASE_ERROR', message: (error as Error).message } }
    }
  })

  // Update task
  fastify.put<{ Params: { id: string }; Body: UpdateTaskInput }>('/:id', async (request) => {
    const updates: string[] = []
    const params: unknown[] = []

    if (request.body.name !== undefined) {
      updates.push('name = ?')
      params.push(request.body.name)
    }
    if (request.body.description !== undefined) {
      updates.push('description = ?')
      params.push(request.body.description)
    }
    if (request.body.script !== undefined) {
      updates.push('script = ?')
      params.push(request.body.script)
    }
    if (request.body.schedule !== undefined) {
      updates.push('schedule = ?')
      params.push(request.body.schedule)
    }
    if (request.body.status !== undefined) {
      updates.push('status = ?')
      params.push(request.body.status)
    }

    if (updates.length === 0) {
      return { success: false, error: { code: 'VALIDATION_ERROR', message: 'No updates provided' } }
    }

    updates.push('updated_at = ?')
    params.push(new Date().toISOString())
    params.push(request.params.id)

    db.run(
      `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`,
      params
    )

    return { success: true }
  })

  // Delete task
  fastify.delete<{ Params: { id: string } }>('/:id', async (request) => {
    db.run('DELETE FROM tasks WHERE id = ?', [request.params.id])

    return { success: true }
  })

  // Start task execution
  fastify.post<{ Params: { id: string } }>('/:id/start', async (request) => {
    const timestamp = new Date().toISOString()

    // Update task status
    db.run(
      `UPDATE tasks SET status = 'running', started_at = ?, updated_at = ? WHERE id = ?`,
      [timestamp, timestamp, request.params.id]
    )

    return { success: true, data: { status: 'running' } }
  })

  // Complete task
  fastify.post<{ Params: { id: string }; Body: { result?: string } }>('/:id/complete', async (request) => {
    const timestamp = new Date().toISOString()

    db.run(
      `UPDATE tasks SET status = 'completed', result = ?, completed_at = ?, updated_at = ? WHERE id = ?`,
      [request.body.result || null, timestamp, timestamp, request.params.id]
    )

    return { success: true, data: { status: 'completed' } }
  })

  // Fail task
  fastify.post<{ Params: { id: string }; Body: { error?: string } }>('/:id/fail', async (request) => {
    const timestamp = new Date().toISOString()

    db.run(
      `UPDATE tasks SET status = 'failed', error = ?, completed_at = ?, updated_at = ? WHERE id = ?`,
      [request.body.error || null, timestamp, timestamp, request.params.id]
    )

    return { success: true, data: { status: 'failed' } }
  })

  // Cancel task
  fastify.post<{ Params: { id: string } }>('/:id/cancel', async (request) => {
    const timestamp = new Date().toISOString()

    db.run(
      `UPDATE tasks SET status = 'cancelled', completed_at = ?, updated_at = ? WHERE id = ?`,
      [timestamp, timestamp, request.params.id]
    )

    return { success: true, data: { status: 'cancelled' } }
  })
}

export default routes
