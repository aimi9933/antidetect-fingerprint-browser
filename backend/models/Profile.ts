import { v4 as uuidv4 } from 'uuid';
import type { SQLiteDatabase } from '../../database/sqlite.js';
import type { Profile, Fingerprint, ProxyConfig } from '../../src/types/index.js';

export class ProfileModel {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Get all profiles
   */
  async getAll(limit: number = 100, offset: number = 0): Promise<Profile[]> {
    const rows = await this.db.all(
      `SELECT * FROM profiles ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get profile by ID
   */
  async getById(id: string): Promise<Profile | null> {
    const row = await this.db.get('SELECT * FROM profiles WHERE id = ?', [id]);

    if (!row) {
      return null;
    }

    return this.deserialize(row);
  }

  /**
   * Get profile by name
   */
  async getByName(name: string): Promise<Profile | null> {
    const row = await this.db.get('SELECT * FROM profiles WHERE name = ?', [name]);

    if (!row) {
      return null;
    }

    return this.deserialize(row);
  }

  /**
   * Create a new profile
   */
  async create(data: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>): Promise<Profile> {
    const id = uuidv4();
    const now = new Date();

    const profile: Profile = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now
    };

    await this.db.run(
      `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        profile.id,
        profile.name,
        JSON.stringify(profile.fingerprint),
        JSON.stringify(profile.proxy),
        profile.userDataDir,
        profile.status,
        profile.createdAt.toISOString(),
        profile.updatedAt.toISOString()
      ]
    );

    return profile;
  }

  /**
   * Update a profile
   */
  async update(
    id: string,
    updates: Partial<
      Pick<Profile, 'name' | 'fingerprint' | 'proxy' | 'userDataDir' | 'status'>
    >
  ): Promise<Profile | null> {
    const profile = await this.getById(id);
    if (!profile) {
      return null;
    }

    const updatedProfile: Profile = {
      ...profile,
      ...updates,
      updatedAt: new Date()
    };

    const fields: string[] = [];
    const values: any[] = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.fingerprint !== undefined) {
      fields.push('fingerprint = ?');
      values.push(JSON.stringify(updates.fingerprint));
    }
    if (updates.proxy !== undefined) {
      fields.push('proxy = ?');
      values.push(JSON.stringify(updates.proxy));
    }
    if (updates.userDataDir !== undefined) {
      fields.push('user_data_dir = ?');
      values.push(updates.userDataDir);
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }

    fields.push('updated_at = ?');
    values.push(updatedProfile.updatedAt.toISOString());
    values.push(id);

    await this.db.run(
      `UPDATE profiles SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return updatedProfile;
  }

  /**
   * Delete a profile
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.db.run('DELETE FROM profiles WHERE id = ?', [id]);
    return (result.changes || 0) > 0;
  }

  /**
   * Update profile status
   */
  async updateStatus(id: string, status: Profile['status']): Promise<Profile | null> {
    return this.update(id, { status });
  }

  /**
   * Get profiles by status
   */
  async getByStatus(status: Profile['status']): Promise<Profile[]> {
    const rows = await this.db.all('SELECT * FROM profiles WHERE status = ?', [status]);

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get profiles by group
   */
  async getByGroup(groupId: string): Promise<Profile[]> {
    const rows = await this.db.all(
      `SELECT p.* FROM profiles p
       INNER JOIN profile_groups pg ON p.id = pg.profile_id
       WHERE pg.group_id = ?
       ORDER BY p.created_at DESC`,
      [groupId]
    );

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get total profile count
   */
  async getCount(): Promise<number> {
    const result = await this.db.get('SELECT COUNT(*) as count FROM profiles');
    return result?.count || 0;
  }

  /**
   * Deserialize database row to Profile object
   */
  private deserialize(row: any): Profile {
    return {
      id: row.id,
      name: row.name,
      fingerprint: JSON.parse(row.fingerprint) as Fingerprint,
      proxy: JSON.parse(row.proxy) as ProxyConfig,
      userDataDir: row.user_data_dir,
      status: row.status,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }
}
