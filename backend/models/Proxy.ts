import { v4 as uuidv4 } from 'uuid';
import type { SQLiteDatabase } from '../../database/sqlite.js';
import type { Proxy } from '../../src/types/index.js';

export class ProxyModel {
  constructor(private db: SQLiteDatabase) {}

  /**
   * Get all proxies
   */
  async getAll(limit: number = 100, offset: number = 0): Promise<Proxy[]> {
    const rows = await this.db.all(
      `SELECT * FROM proxies ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get proxy by ID
   */
  async getById(id: string): Promise<Proxy | null> {
    const row = await this.db.get('SELECT * FROM proxies WHERE id = ?', [id]);

    if (!row) {
      return null;
    }

    return this.deserialize(row);
  }

  /**
   * Create a new proxy
   */
  async create(data: Omit<Proxy, 'id' | 'createdAt' | 'updatedAt'>): Promise<Proxy> {
    const id = uuidv4();
    const now = new Date();

    const proxy: Proxy = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now
    };

    await this.db.run(
      `INSERT INTO proxies (id, protocol, host, port, username, password, verify_at, is_alive, failure_count, last_tested_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        proxy.id,
        proxy.protocol,
        proxy.host,
        proxy.port,
        proxy.username || null,
        proxy.password || null,
        proxy.verifyAt?.toISOString() || null,
        proxy.isAlive ? 1 : 0,
        proxy.failureCount || 0,
        proxy.lastTestedAt?.toISOString() || null,
        proxy.createdAt.toISOString(),
        proxy.updatedAt.toISOString()
      ]
    );

    return proxy;
  }

  /**
   * Update a proxy
   */
  async update(
    id: string,
    updates: Partial<
      Pick<
        Proxy,
        'protocol' | 'host' | 'port' | 'username' | 'password' | 'verifyAt' | 'isAlive' | 'failureCount' | 'lastTestedAt'
      >
    >
  ): Promise<Proxy | null> {
    const proxy = await this.getById(id);
    if (!proxy) {
      return null;
    }

    const updatedProxy: Proxy = {
      ...proxy,
      ...updates,
      updatedAt: new Date()
    };

    const fields: string[] = [];
    const values: any[] = [];

    if (updates.protocol !== undefined) {
      fields.push('protocol = ?');
      values.push(updates.protocol);
    }
    if (updates.host !== undefined) {
      fields.push('host = ?');
      values.push(updates.host);
    }
    if (updates.port !== undefined) {
      fields.push('port = ?');
      values.push(updates.port);
    }
    if (updates.username !== undefined) {
      fields.push('username = ?');
      values.push(updates.username);
    }
    if (updates.password !== undefined) {
      fields.push('password = ?');
      values.push(updates.password);
    }
    if (updates.verifyAt !== undefined) {
      fields.push('verify_at = ?');
      values.push(updates.verifyAt.toISOString());
    }
    if (updates.isAlive !== undefined) {
      fields.push('is_alive = ?');
      values.push(updates.isAlive ? 1 : 0);
    }
    if (updates.failureCount !== undefined) {
      fields.push('failure_count = ?');
      values.push(updates.failureCount);
    }
    if (updates.lastTestedAt !== undefined) {
      fields.push('last_tested_at = ?');
      values.push(updates.lastTestedAt.toISOString());
    }

    fields.push('updated_at = ?');
    values.push(updatedProxy.updatedAt.toISOString());
    values.push(id);

    await this.db.run(
      `UPDATE proxies SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    return updatedProxy;
  }

  /**
   * Delete a proxy
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.db.run('DELETE FROM proxies WHERE id = ?', [id]);
    return (result.changes || 0) > 0;
  }

  /**
   * Update proxy verification status
   */
  async updateVerificationStatus(
    id: string,
    isAlive: boolean,
    failureCount?: number
  ): Promise<Proxy | null> {
    const updates: Partial<Proxy> = {
      isAlive,
      lastTestedAt: new Date(),
      verifyAt: new Date()
    };

    if (failureCount !== undefined) {
      updates.failureCount = failureCount;
    }

    return this.update(id, updates);
  }

  /**
   * Get proxies by protocol
   */
  async getByProtocol(protocol: Proxy['protocol']): Promise<Proxy[]> {
    const rows = await this.db.all('SELECT * FROM proxies WHERE protocol = ?', [protocol]);

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get alive proxies
   */
  async getAliveProxies(): Promise<Proxy[]> {
    const rows = await this.db.all('SELECT * FROM proxies WHERE is_alive = 1');

    return rows.map((row) => this.deserialize(row));
  }

  /**
   * Get total proxy count
   */
  async getCount(): Promise<number> {
    const result = await this.db.get('SELECT COUNT(*) as count FROM proxies');
    return result?.count || 0;
  }

  /**
   * Get alive proxy count
   */
  async getAliveCount(): Promise<number> {
    const result = await this.db.get('SELECT COUNT(*) as count FROM proxies WHERE is_alive = 1');
    return result?.count || 0;
  }

  /**
   * Deserialize database row to Proxy object
   */
  private deserialize(row: any): Proxy {
    return {
      id: row.id,
      protocol: row.protocol,
      host: row.host,
      port: row.port,
      username: row.username || undefined,
      password: row.password || undefined,
      verifyAt: row.verify_at ? new Date(row.verify_at) : undefined,
      isAlive: row.is_alive === 1,
      failureCount: row.failure_count,
      lastTestedAt: row.last_tested_at ? new Date(row.last_tested_at) : undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }
}
