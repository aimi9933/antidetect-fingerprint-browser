import { v4 as uuidv4 } from 'uuid';
import type { SQLiteDatabase } from '../../database/sqlite.js';
import type { Task } from '../../src/types/index.js';

export class TaskModel {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Get all tasks
   */
  async getAll(limit: number = 100, offset: number = 0): Promise<Task[]> {
    const rows = await this.db.all(
      `SELECT * FROM tasks ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get task by ID
   */
  async getById(id: string): Promise<Task | null> {
    const row = await this.db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    if (!row) {
      return null;
    }

    return this.deserialize(row);
  }

  /**
   * Get tasks by profile ID
   */
  async getByProfileId(profileId: string): Promise<Task[]> {
    const rows = await this.db.all(
      'SELECT * FROM tasks WHERE profile_id = ? ORDER BY created_at DESC',
      [profileId]
    );

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get tasks by status
   */
  async getByStatus(status: Task['status']): Promise<Task[]> {
    const rows = await this.db.all('SELECT * FROM tasks WHERE status = ?', [status]);

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get pending tasks scheduled before a certain time
   */
  async getScheduledTasks(before: Date): Promise<Task[]> {
    const rows = await this.db.all(
      `SELECT * FROM tasks
       WHERE status = 'pending'
       AND scheduled_at IS NOT NULL
       AND scheduled_at <= ?
       ORDER BY scheduled_at ASC`,
      [before.toISOString()]
    );

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Create a new task
   */
  async create(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const id = uuidv4();
    const now = new Date();

    const task: Task = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now
    };

    await this.db.run(
      `INSERT INTO tasks (id, profile_id, name, type, config, status, scheduled_at, started_at, completed_at, result, error_message, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        task.id,
        task.profileId,
        task.name,
        task.type,
        JSON.stringify(task.config),
        task.status,
        task.scheduledAt?.toISOString() || null,
        task.startedAt?.toISOString() || null,
        task.completedAt?.toISOString() || null,
        task.result ? JSON.stringify(task.result) : null,
        task.errorMessage || null,
        task.createdAt.toISOString(),
        task.updatedAt.toISOString()
      ]
    );

    return task;
  }

  /**
   * Update a task
   */
  async update(
    id: string,
    updates: Partial<
      Pick<
        Task,
        | 'name'
        | 'type'
        | 'config'
        | 'status'
        | 'scheduledAt'
        | 'startedAt'
        | 'completedAt'
        | 'result'
        | 'errorMessage'
      >
    >
  ): Promise<Task | null> {
    const task = await this.getById(id);
    if (!task) {
      return null;
    }

    const updatedTask: Task = {
      ...task,
      ...updates,
      updatedAt: new Date()
    };

    const fields: string[] = [];
    const values: any[] = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.type !== undefined) {
      fields.push('type = ?');
      values.push(updates.type);
    }
    if (updates.config !== undefined) {
      fields.push('config = ?');
      values.push(JSON.stringify(updates.config));
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }
    if (updates.scheduledAt !== undefined) {
      fields.push('scheduled_at = ?');
      values.push(updates.scheduledAt.toISOString());
    }
    if (updates.startedAt !== undefined) {
      fields.push('started_at = ?');
      values.push(updates.startedAt.toISOString());
    }
    if (updates.completedAt !== undefined) {
      fields.push('completed_at = ?');
      values.push(updates.completedAt.toISOString());
    }
    if (updates.result !== undefined) {
      fields.push('result = ?');
      values.push(JSON.stringify(updates.result));
    }
    if (updates.errorMessage !== undefined) {
      fields.push('error_message = ?');
      values.push(updates.errorMessage);
    }

    fields.push('updated_at = ?');
    values.push(updatedTask.updatedAt.toISOString());
    values.push(id);

    await this.db.run(
      `UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return updatedTask;
  }

  /**
   * Delete a task
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.db.run('DELETE FROM tasks WHERE id = ?', [id]);
    return (result.changes || 0) > 0;
  }

  /**
   * Start a task
   */
  async startTask(id: string): Promise<Task | null> {
    return this.update(id, {
      status: 'running',
      startedAt: new Date()
    });
  }

  /**
   * Complete a task
   */
  async completeTask(id: string, result?: any): Promise<Task | null> {
    return this.update(id, {
      status: 'completed',
      completedAt: new Date(),
      result
    });
  }

  /**
   * Fail a task
   */
  async failTask(id: string, errorMessage: string): Promise<Task | null> {
    return this.update(id, {
      status: 'failed',
      completedAt: new Date(),
      errorMessage
    });
  }

  /**
   * Cancel a task
   */
  async cancelTask(id: string): Promise<Task | null> {
    return this.update(id, {
      status: 'cancelled'
    });
  }

  /**
   * Get total task count
   */
  async getCount(): Promise<number> {
    const result = await this.db.get('SELECT COUNT(*) as count FROM tasks');
    return result?.count || 0;
  }

  /**
   * Get task count by status
   */
  async getCountByStatus(status: Task['status']): Promise<number> {
    const result = await this.db.get('SELECT COUNT(*) as count FROM tasks WHERE status = ?', [
      status
    ]);
    return result?.count || 0;
  }

  /**
   * Deserialize database row to Task object
   */
  private deserialize(row: any): Task {
    return {
      id: row.id,
      profileId: row.profile_id,
      name: row.name,
      type: row.type,
      config: JSON.parse(row.config),
      status: row.status,
      scheduledAt: row.scheduled_at ? new Date(row.scheduled_at) : undefined,
      startedAt: row.started_at ? new Date(row.started_at) : undefined,
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      result: row.result ? JSON.parse(row.result) : undefined,
      errorMessage: row.error_message || undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }
}
