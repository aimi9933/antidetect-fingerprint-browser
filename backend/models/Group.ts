import { v4 as uuidv4 } from 'uuid';
import type { SQLiteDatabase } from '../../database/sqlite.js';
import type { Group } from '../../src/types/index.js';

export class GroupModel {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Get all groups
   */
  async getAll(limit: number = 100, offset: number = 0): Promise<Group[]> {
    const rows = await this.db.all(
      `SELECT * FROM groups ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get group by ID
   */
  async getById(id: string): Promise<Group | null> {
    const row = await this.db.get('SELECT * FROM groups WHERE id = ?', [id]);

    if (!row) {
      return null;
    }

    return this.deserialize(row);
  }

  /**
   * Get group by name
   */
  async getByName(name: string): Promise<Group | null> {
    const row = await this.db.get('SELECT * FROM groups WHERE name = ?', [name]);

    if (!row) {
      return null;
    }

    return this.deserialize(row);
  }

  /**
   * Create a new group
   */
  async create(data: Omit<Group, 'id' | 'createdAt' | 'updatedAt' | 'profileCount'>): Promise<Group> {
    const id = uuidv4();
    const now = new Date();

    const group: Group = {
      ...data,
      id,
      profileCount: 0,
      createdAt: now,
      updatedAt: now
    };

    await this.db.run(
      `INSERT INTO groups (id, name, description, color, profile_count, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        group.id,
        group.name,
        group.description || null,
        group.color || null,
        group.profileCount,
        group.createdAt.toISOString(),
        group.updatedAt.toISOString()
      ]
    );

    return group;
  }

  /**
   * Update a group
   */
  async update(
    id: string,
    updates: Partial<Pick<Group, 'name' | 'description' | 'color'>>
  ): Promise<Group | null> {
    const group = await this.getById(id);
    if (!group) {
      return null;
    }

    const updatedGroup: Group = {
      ...group,
      ...updates,
      updatedAt: new Date()
    };

    const fields: string[] = [];
    const values: any[] = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.color !== undefined) {
      fields.push('color = ?');
      values.push(updates.color);
    }

    fields.push('updated_at = ?');
    values.push(updatedGroup.updatedAt.toISOString());
    values.push(id);

    await this.db.run(
      `UPDATE groups SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return updatedGroup;
  }

  /**
   * Delete a group
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.db.run('DELETE FROM groups WHERE id = ?', [id]);
    return (result.changes || 0) > 0;
  }

  /**
   * Add a profile to a group
   */
  async addProfile(groupId: string, profileId: string): Promise<boolean> {
    // Check if profile is already in group
    const existing = await this.db.get(
      'SELECT * FROM profile_groups WHERE group_id = ? AND profile_id = ?',
      [groupId, profileId]
    );

    if (existing) {
      return true;
    }

    await this.db.run(
      'INSERT INTO profile_groups (group_id, profile_id) VALUES (?, ?)',
      [groupId, profileId]
    );

    // Update group profile count
    await this.updateProfileCount(groupId);

    return true;
  }

  /**
   * Remove a profile from a group
   */
  async removeProfile(groupId: string, profileId: string): Promise<boolean> {
    const result = await this.db.run(
      'DELETE FROM profile_groups WHERE group_id = ? AND profile_id = ?',
      [groupId, profileId]
    );

    if ((result.changes || 0) > 0) {
      // Update group profile count
      await this.updateProfileCount(groupId);
      return true;
    }

    return false;
  }

  /**
   * Get all profiles in a group
   */
  async getProfileIds(groupId: string): Promise<string[]> {
    const rows = await this.db.all(
      'SELECT profile_id FROM profile_groups WHERE group_id = ?',
      [groupId]
    );

    return rows.map((row) => row.profile_id);
  }

  /**
   * Update profile count for a group
   */
  async updateProfileCount(groupId: string): Promise<void> {
    const result = await this.db.get(
      'SELECT COUNT(*) as count FROM profile_groups WHERE group_id = ?',
      [groupId]
    );

    const count = result?.count || 0;

    await this.db.run(
      'UPDATE groups SET profile_count = ?, updated_at = ? WHERE id = ?',
      [count, new Date().toISOString(), groupId]
    );
  }

  /**
   * Deserialize database row to Group object
   */
  private deserialize(row: any): Group {
    return {
      id: row.id,
      name: row.name,
      description: row.description || undefined,
      color: row.color || undefined,
      profileCount: row.profile_count,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }
}
