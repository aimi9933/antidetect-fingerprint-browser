import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { SCHEMA, INITIAL_VERSION } from './schema';
import logger from '../electron/utils/logger';

class Database {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor() {
    // Default path, should be overridden by config
    this.dbPath = process.env.SQLITE_DB_PATH || path.join(process.cwd(), 'app-data', 'app.db');
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  public init(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, async (err) => {
        if (err) {
          logger.error('Failed to connect to SQLite', err);
          reject(err);
          return;
        }
        logger.info('Connected to SQLite database at ' + this.dbPath);
        
        try {
          await this.initializeSchema();
          resolve();
        } catch (schemaErr) {
          reject(schemaErr);
        }
      });
    });
  }

  private async initializeSchema(): Promise<void> {
    await this.run(SCHEMA.schema_version);
    await this.run(SCHEMA.profiles);
    await this.run(SCHEMA.proxies);
    await this.run(SCHEMA.groups);
    await this.run(SCHEMA.profile_groups);

    const versionRow = await this.get<{ version: number }>('SELECT MAX(version) as version FROM schema_version');
    if (!versionRow || versionRow.version === null) {
      await this.run('INSERT INTO schema_version (version) VALUES (?)', [INITIAL_VERSION]);
      logger.info('Database schema initialized to version ' + INITIAL_VERSION);
    }
  }

  public run(sql: string, params: any[] = []): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db?.run(sql, params, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  public get<T>(sql: string, params: any[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
      this.db?.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row as T);
      });
    });
  }

  public all<T>(sql: string, params: any[] = []): Promise<T[]> {
    return new Promise((resolve, reject) => {
      this.db?.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows as T[]);
      });
    });
  }

  public async transaction<T>(callback: () => Promise<T>): Promise<T> {
    await this.run('BEGIN TRANSACTION');
    try {
      const result = await callback();
      await this.run('COMMIT');
      return result;
    } catch (err) {
      await this.run('ROLLBACK');
      throw err;
    }
  }

  public close(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db?.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  public async backup(backupPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // For SQLite3, backup is a bit more complex with the node-sqlite3 driver
      // A simple way is to copy the file if the DB is not being written to
      // Or use the .backup command if we use a different driver or shell
      // For now, let's implement a simple file copy
      try {
        fs.copyFileSync(this.dbPath, backupPath);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }
}

const db = new Database();
export default db;
