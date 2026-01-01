import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { SCHEMA, INITIAL_VERSION } from './schema';

class Database {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor() {
    // Default path, can be overridden by config
    this.dbPath = process.env.SQLITE_DB_PATH || path.join(process.cwd(), 'app-data', 'app.db');
  }

  async init(): Promise<void> {
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, async (err) => {
        if (err) {
          reject(err);
          return;
        }
        try {
          await this.setup();
          resolve();
        } catch (e) {
          reject(e);
        }
      });
    });
  }

  private async setup(): Promise<void> {
    await this.run(SCHEMA);
    
    const version = await this.get<{ version: number }>('SELECT version FROM schema_version');
    if (!version) {
      await this.run('INSERT INTO schema_version (version) VALUES (?)', [INITIAL_VERSION]);
    }
  }

  run(sql: string, params: any[] = []): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db?.run(sql, params, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  get<T>(sql: string, params: any[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
      this.db?.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row as T);
      });
    });
  }

  all<T>(sql: string, params: any[] = []): Promise<T[]> {
    return new Promise((resolve, reject) => {
      this.db?.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows as T[]);
      });
    });
  }

  async transaction<T>(callback: (db: Database) => Promise<T>): Promise<T> {
    await this.run('BEGIN TRANSACTION');
    try {
      const result = await callback(this);
      await this.run('COMMIT');
      return result;
    } catch (e) {
      await this.run('ROLLBACK');
      throw e;
    }
  }

  close(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db?.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

export const db = new Database();
