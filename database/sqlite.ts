import Database from 'sqlite3';
import { promises as fs } from 'fs';
import path from 'path';
import {
  getAllTables,
  createIndexes,
  insertInitialSchemaVersion,
  schemaVersion,
  getCurrentSchemaVersion,
} from './schema.js';

class SQLiteConnection {
  private db: Database.Database | null = null;
  private dbPath: string;

  constructor(dbPath: string = './app-data/app.db') {
    this.dbPath = path.resolve(dbPath);
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const dir = path.dirname(this.dbPath);
      fs.mkdir(dir, { recursive: true })
        .then(() => {
          this.db = new Database.Database(this.dbPath, (err) => {
            if (err) {
              reject(err);
            } else {
              this.db?.run('PRAGMA journal_mode = WAL');
              this.db?.run('PRAGMA foreign_keys = ON');
              resolve();
            }
          });
        })
        .catch(reject);
    });
  }

  async initialize(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not connected');
    }

    try {
      // Check if schema version exists and matches
      const currentVersion = await this.getSchemaVersion();

      if (currentVersion === null) {
        // Fresh database, create all tables
        for (const tableSql of getAllTables) {
          await this.run(tableSql);
        }

        // Create indexes
        for (const indexSql of createIndexes) {
          await this.run(indexSql);
        }

        // Insert initial schema version
        await this.run(insertInitialSchemaVersion, [schemaVersion, 'Initial schema']);
      } else if (currentVersion < schemaVersion) {
        // Run migrations if needed
        await this.runMigrations(currentVersion, schemaVersion);
      }
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  async getSchemaVersion(): Promise<number | null> {
    try {
      const row = await this.get<{ version: number }>(getCurrentSchemaVersion);
      return row ? row.version : null;
    } catch (error) {
      return null;
    }
  }

  async runMigrations(fromVersion: number, toVersion: number): Promise<void> {
    console.log(`Migrating database from version ${fromVersion} to ${toVersion}`);
    // Migration logic will be added here as needed
    // For now, we only have version 1, so no migrations needed
  }

  async run(sql: string, params: any[] = []): Promise<Database.RunResult> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }
      this.db.run(sql, params, function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this);
        }
      });
    });
  }

  async get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }
      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row as T);
        }
      });
    });
  }

  async all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows as T[]);
        }
      });
    });
  }

  async transaction<T>(callback: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }
      this.db.serialize(() => {
        this.db!.run('BEGIN TRANSACTION');
        callback()
          .then((result) => {
            this.db!.run('COMMIT', (err) => {
              if (err) {
                this.db!.run('ROLLBACK');
                reject(err);
              } else {
                resolve(result);
              }
            });
          })
          .catch((err) => {
            this.db!.run('ROLLBACK');
            reject(err);
          });
      });
    });
  }

  async backup(backupPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not connected'));
        return;
      }
      this.db.serialize(() => {
        this.db!.run('VACUUM INTO ?', [backupPath], (err) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        });
      });
    });
  }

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

  isConnected(): boolean {
    return this.db !== null;
  }
}

// Singleton instance
let instance: SQLiteConnection | null = null;

export async function getDatabase(dbPath?: string): Promise<SQLiteConnection> {
  if (!instance) {
    const envDbPath = process.env.SQLITE_DB_PATH;
    instance = new SQLiteConnection(dbPath || envDbPath);
    await instance.connect();
    await instance.initialize();
  }
  return instance;
}

export { SQLiteConnection };
export default getDatabase;
