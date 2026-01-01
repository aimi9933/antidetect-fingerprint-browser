import Database from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { applyMigrations } from './schema.js';

export interface DatabaseConfig {
  dbPath: string;
  migrate?: boolean;
  verbose?: boolean;
}

/**
 * SQLite database wrapper class
 */
export class SQLiteDatabase {
  private db: Database.Database | null = null;
  private dbPath: string;
  private verbose: boolean;

  constructor(config: DatabaseConfig) {
    this.dbPath = config.dbPath;
    this.verbose = config.verbose || false;
  }

  /**
   * Initialize database connection
   */
  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Ensure directory exists
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const mode = this.verbose ? Database.verbose() : Database;

      this.db = new mode.Database(this.dbPath, (err) => {
        if (err) {
          reject(err);
        } else {
          // Enable foreign keys
          this.db!.run('PRAGMA foreign_keys = ON');
          // Set journal mode to WAL for better performance
          this.db!.run('PRAGMA journal_mode = WAL');
          resolve();
        }
      });
    });
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        resolve();
        return;
      }

      this.db.close((err) => {
        if (err) {
          reject(err);
        } else {
          this.db = null;
          resolve();
        }
      });
    });
  }

  /**
   * Execute a query and return all rows
   */
  async all(sql: string, params: any[] = []): Promise<any[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }

      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  /**
   * Execute a query and return the first row
   */
  async get(sql: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }

      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  /**
   * Execute a query and return the run result
   */
  async run(sql: string, params: any[] = []): Promise<Database.RunResult> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }

      this.db.run(sql, params, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({
            lastID: this.lastID,
            changes: this.changes
          });
        }
      });
    });
  }

  /**
   * Execute a query without returning results (for multiple statements)
   */
  async exec(sql: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }

      this.db.exec(sql, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  /**
   * Execute multiple queries within a transaction
   */
  async transaction(queries: Array<{ sql: string; params?: any[] }>): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }

      this.db.serialize(() => {
        this.db!.run('BEGIN TRANSACTION');
        
        let hasError = false;
        
        for (const query of queries) {
          this.db!.run(query.sql, query.params || [], (err) => {
            if (err && !hasError) {
              hasError = true;
              this.db!.run('ROLLBACK');
              reject(err);
            }
          });
        }

        if (!hasError) {
          this.db!.run('COMMIT', (err) => {
            if (err) {
              this.db!.run('ROLLBACK');
              reject(err);
            } else {
              resolve();
            }
          });
        }
      });
    });
  }

  /**
   * Apply database migrations
   */
  async migrate(): Promise<void> {
    await applyMigrations(this);
  }

  /**
   * Create a prepared statement
   */
  prepare(sql: string): Database.Statement {
    if (!this.db) {
      throw new Error('Database not connected');
    }
    return this.db.prepare(sql);
  }

  /**
   * Backup database to a file
   */
  async backup(backupPath: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }

      // Ensure backup directory exists
      const dir = path.dirname(backupPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const backupDb = new Database(backupPath, (err) => {
        if (err) {
          reject(err);
          return;
        }

        // Perform backup
        this.db!.backup(backupDb)
          .then(() => {
            backupDb.close();
            resolve();
          })
          .catch((err) => {
            backupDb.close();
            reject(err);
          });
      });
    });
  }

  /**
   * Restore database from a backup file
   */
  async restore(backupPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }

      if (!fs.existsSync(backupPath)) {
        reject(new Error('Backup file not found'));
        return;
      }

      const backupDb = new Database(backupPath, (err) => {
        if (err) {
          reject(err);
          return;
        }

        // Close current connection and copy backup file
        this.close().then(() => {
          fs.copyFileSync(backupPath, this.dbPath);
          backupDb.close();
          this.connect().then(() => resolve()).catch(reject);
        }).catch(reject);
      });
    });
  }
}

/**
 * Create and initialize database instance
 */
export async function createDatabase(config: DatabaseConfig): Promise<SQLiteDatabase> {
  const db = new SQLiteDatabase(config);
  await db.connect();
  
  if (config.migrate !== false) {
    await db.migrate();
  }

  return db;
}
