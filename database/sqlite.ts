import Database from 'better-sqlite3';
import { promises as fs } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { SCHEMA_VERSION, MIGRATIONS, TRIGGERS } from './schema.js';

export class SQLiteDatabase {
  private db: Database.Database;
  private dbPath: string;
  private isInitialized = false;

  constructor(dbPath: string) {
    this.dbPath = dbPath;
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
  }

  /**
   * Initialize database schema and run migrations
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    // Ensure database directory exists
    const dbDir = path.dirname(this.dbPath);
    await fs.mkdir(dbDir, { recursive: true });

    // Run migrations
    await this.runMigrations();

    // Create triggers
    this.createTriggers();

    this.isInitialized = true;
  }

  /**
   * Get current schema version
   */
  private getSchemaVersion(): number {
    const stmt = this.db.prepare('SELECT version FROM schema_version ORDER BY version DESC LIMIT 1');
    const result = stmt.get() as { version: number } | undefined;
    return result?.version ?? 0;
  }

  /**
   * Run migrations to bring database to latest version
   */
  private async runMigrations(): Promise<void> {
    const currentVersion = this.getSchemaVersion();
    const latestVersion = SCHEMA_VERSION;

    if (currentVersion === latestVersion) {
      return;
    }

    // Run migrations in a transaction
    const migrate = this.db.transaction(() => {
      for (let version = currentVersion + 1; version <= latestVersion; version++) {
        const migrations = MIGRATIONS[version];
        if (migrations) {
          for (const sql of migrations) {
            this.db.exec(sql);
          }

          // Record this migration
          this.db.prepare('INSERT INTO schema_version (version) VALUES (?)').run(version);
          console.log(`Applied migration version ${version}`);
        }
      }
    });

    migrate();
  }

  /**
   * Create database triggers
   */
  private createTriggers(): void {
    for (const triggerName in TRIGGERS) {
      this.db.exec(TRIGGERS[triggerName as keyof typeof TRIGGERS]);
    }
  }

  /**
   * Execute a query and return all rows
   */
  all<T = any>(sql: string, params: any[] = []): T[] {
    const stmt = this.db.prepare(sql);
    return stmt.all(...params) as T[];
  }

  /**
   * Execute a query and return the first row
   */
  get<T = any>(sql: string, params: any[] = []): T | undefined {
    const stmt = this.db.prepare(sql);
    return stmt.get(...params) as T | undefined;
  }

  /**
   * Execute a query that doesn't return rows (INSERT, UPDATE, DELETE)
   */
  run(sql: string, params: any[] = []): Database.RunResult {
    const stmt = this.db.prepare(sql);
    return stmt.run(...params);
  }

  /**
   * Execute a query and return the first value
   */
  getScalar<T = any>(sql: string, params: any[] = []): T | undefined {
    const stmt = this.db.prepare(sql);
    const result = stmt.get(...params) as any;
    return result ? Object.values(result)[0] as T : undefined;
  }

  /**
   * Execute multiple statements in a transaction
   */
  transaction<T>(fn: () => T): T {
    return this.db.transaction(fn)();
  }

  /**
   * Backup database to a file
   */
  async backup(backupPath: string): Promise<void> {
    const backupDir = path.dirname(backupPath);
    await fs.mkdir(backupDir, { recursive: true });

    const backup = this.db.backup(backupPath);
    backup.step(-1); // Copy all pages
    backup.close();
  }

  /**
   * Restore database from a backup file
   */
  async restore(backupPath: string): Promise<void> {
    if (!(await fs.access(backupPath).then(() => true).catch(() => false))) {
      throw new Error(`Backup file not found: ${backupPath}`);
    }

    this.db.close();
    await fs.copyFile(backupPath, this.dbPath);
    this.db = new Database(this.dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
  }

  /**
   * Close database connection
   */
  close(): void {
    this.db.close();
    this.isInitialized = false;
  }

  /**
   * Generate a new UUID
   */
  generateId(): string {
    return uuidv4();
  }
}

/**
 * Singleton instance for the application
 */
let dbInstance: SQLiteDatabase | null = null;

export async function getDatabase(dbPath: string): Promise<SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = new SQLiteDatabase(dbPath);
    await dbInstance.initialize();
  }
  return dbInstance;
}

export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
