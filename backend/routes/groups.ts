/**
 * Group Routes
 * API endpoints for managing profile groups
 */

import { FastifyPluginAsync } from 'fastify'
import { getDatabase } from '../../database/sqlite.js'
import { Group, CreateGroupInput, UpdateGroupInput } from '../../src/types/index.js'

const routes: FastifyPluginAsync = async (fastify) => {
  const db = getDatabase()

  // List all groups
  fastify.get('/', async () => {
    const result = db.query<Group>(
      `SELECT * FROM groups ORDER BY created_at DESC`
    )

    return {
      success: true,
      data: { groups: result.data || [] }
    }
  })

  // Get single group
  fastify.get<{ Params: { id: string } }>('/:id', async (request) => {
    const result = db.get<Group>(
      `SELECT * FROM groups WHERE id = ?`,
      [request.params.id]
    )

    if (result.data) {
      return { success: true, data: result.data }
    }

    return { success: false, error: { code: 'NOT_FOUND', message: 'Group not found' } }
  })

  // Create group
  fastify.post<{ Body: CreateGroupInput }>('/', async (request) => {
    const { v4: uuidv4 } = await import('uuid')
    const id = uuidv4()
    const timestamp = new Date().toISOString()

    try {
      db.run(
        `INSERT INTO groups (id, name, description, color, profile_count, created_at, updated_at)
         VALUES (?, ?, ?, ?, 0, ?, ?)`,
        [
          id,
          request.body.name,
          request.body.description || null,
          request.body.color || '#3B82F6',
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
          color: request.body.color || '#3B82F6',
          profileCount: 0,
          createdAt: timestamp,
          updatedAt: timestamp
        }
      }
    } catch (error) {
      return { success: false, error: { code: 'DATABASE_ERROR', message: (error as Error).message } }
    }
  })

  // Update group
  fastify.put<{ Params: { id: string }; Body: UpdateGroupInput }>('/:id', async (request) => {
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
    if (request.body.color !== undefined) {
      updates.push('color = ?')
      params.push(request.body.color)
    }

    if (updates.length === 0) {
      return { success: false, error: { code: 'VALIDATION_ERROR', message: 'No updates provided' } }
    }

    updates.push('updated_at = ?')
    params.push(new Date().toISOString())
    params.push(request.params.id)

    db.run(
      `UPDATE groups SET ${updates.join(', ')} WHERE id = ?`,
      params
    )

    return { success: true }
  })

  // Delete group
  fastify.delete<{ Params: { id: string } }>('/:id', async (request) => {
    // Clear group_id from profiles
    db.run('UPDATE profiles SET group_id = NULL WHERE group_id = ?', [request.params.id])

    // Delete group
    db.run('DELETE FROM groups WHERE id = ?', [request.params.id])

    return { success: true }
  })

  // Add profile to group
  fastify.post<{ Params: { id: string }; Body: { profileId: string } }>('/:id/profiles', async (request) => {
    const { profileId } = request.body

    db.run(
      `UPDATE profiles SET group_id = ?, updated_at = ? WHERE id = ?`,
      [request.params.id, new Date().toISOString(), profileId]
    )

    return { success: true }
  })

  // Remove profile from group
  fastify.delete<{ Params: { id: string }; Body: { profileId: string } }>('/:id/profiles', async (request) => {
    const { profileId } = request.body

    db.run(
      `UPDATE profiles SET group_id = NULL, updated_at = ? WHERE id = ? AND group_id = ?`,
      [new Date().toISOString(), profileId, request.params.id]
    )

    return { success: true }
  })

  // Get group with profiles
  fastify.get<{ Params: { id: string } }>('/:id/with-profiles', async (request) => {
    const groupResult = db.get<Group>(
      `SELECT * FROM groups WHERE id = ?`,
      [request.params.id]
    )

    if (!groupResult.data) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Group not found' } }
    }

    const profilesResult = db.query(
      `SELECT * FROM profiles WHERE group_id = ? ORDER BY created_at DESC`,
      [request.params.id]
    )

    return {
      success: true,
      data: {
        ...groupResult.data,
        profiles: profilesResult.data || []
      }
    }
  })
}

export default routes
