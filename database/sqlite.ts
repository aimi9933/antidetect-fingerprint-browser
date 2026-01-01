// SQLite Database Connection and Initialization
import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Database file path configuration
const DEFAULT_DB_PATH = path.resolve(process.cwd(), 'app-data', 'app.db')

interface DatabaseConfig {
  path?: string
  memory?: boolean
  verbose?: (message: string) => void
}

interface QueryResult<T = unknown> {
  data: T | null
  error: Error | null
}

interface TransactionCallback<T> {
  (): T
}

class SQLiteDatabase {
  private db: Database.Database | null = null
  private dbPath: string

  constructor(config: DatabaseConfig = {}) {
    this.dbPath = config.memory ? ':memory:' : (config.path || DEFAULT_DB_PATH)
  }

  /**
   * Initialize database connection and create tables
   */
  initialize(): void {
    try {
      // Ensure parent directory exists
      const dbDir = path.dirname(this.dbPath)
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true })
      }

      this.db = new Database(this.dbPath)
      this.db.pragma('journal_mode = WAL')
      this.db.pragma('foreign_keys = ON')
      
      this.createTables()
      this.initializeSchemaVersion()
      
      console.log(`Database initialized at: ${this.dbPath}`)
    } catch (error) {
      console.error('Failed to initialize database:', error)
      throw error
    }
  }

  /**
   * Create all required tables
   */
  private createTables(): void {
    if (!this.db) throw new Error('Database not initialized')

    // Schema version tracking
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS schema_version (
        version INTEGER PRIMARY KEY DEFAULT 1,
        migrated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Users table (optional, for future auth)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE,
        password_hash TEXT,
        settings TEXT DEFAULT '{}',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Proxies table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS proxies (
        id TEXT PRIMARY KEY,
        protocol TEXT NOT NULL CHECK (protocol IN ('http', 'socks5', 'none')),
        host TEXT NOT NULL,
        port INTEGER NOT NULL,
        username TEXT,
        password TEXT,
        verify_at DATETIME,
        is_alive BOOLEAN DEFAULT 1,
        failure_count INTEGER DEFAULT 0,
        last_tested_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Groups table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS groups (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        color TEXT DEFAULT '#3B82F6',
        profile_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Profiles table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS profiles (
        id TEXT PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        fingerprint TEXT NOT NULL DEFAULT '{}',
        proxy TEXT DEFAULT '{}',
        user_data_dir TEXT NOT NULL,
        status TEXT DEFAULT 'idle' CHECK (status IN ('idle', 'running', 'stopped')),
        group_id TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE SET NULL
      )
    `)

    // Profile-Group junction table (many-to-many)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS profile_groups (
        profile_id TEXT NOT NULL,
        group_id TEXT NOT NULL,
        PRIMARY KEY (profile_id, group_id),
        FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
        FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
      )
    `)

    // Tasks table (for automation)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        profile_id TEXT,
        script TEXT,
        schedule TEXT,
        status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled')),
        result TEXT,
        error TEXT,
        started_at DATETIME,
        completed_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE SET NULL
      )
    `)

    // Settings table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL DEFAULT '{}',
        description TEXT,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Browser profiles (actual browser instances)
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS browser_instances (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        port INTEGER,
        pid INTEGER,
        status TEXT DEFAULT 'closed' CHECK (status IN ('closed', 'starting', 'running', 'closing', 'crashed')),
        started_at DATETIME,
        closed_at DATETIME,
        error TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
      )
    `)

    // Create indexes for better performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
      CREATE INDEX IF NOT EXISTS idx_profiles_group_id ON profiles(group_id);
      CREATE INDEX IF NOT EXISTS idx_proxy_is_alive ON proxies(is_alive);
      CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
      CREATE INDEX IF NOT EXISTS idx_browser_instances_profile_id ON browser_instances(profile_id);
    `)
  }

  /**
   * Initialize schema version if not exists
   */
  private initializeSchemaVersion(): void {
    const result = this.db!.prepare('SELECT version FROM schema_version').get()
    if (!result) {
      this.db!.prepare('INSERT INTO schema_version (version) VALUES (1)').run()
    }
  }

  /**
   * Get current schema version
   */
  getSchemaVersion(): number {
    if (!this.db) throw new Error('Database not initialized')
    const result = this.db.prepare('SELECT version FROM schema_version').get() as { version: number }
    return result?.version || 1
  }

  /**
   * Execute a query and return results
   */
  query<T>(sql: string, params?: unknown[]): QueryResult<T> {
    try {
      if (!this.db) throw new Error('Database not initialized')
      const statement = this.db.prepare(sql)
      const data = params ? statement.all(...params) : statement.all()
      return { data: data as T, error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  /**
   * Execute a single statement (INSERT, UPDATE, DELETE)
   */
  run(sql: string, params?: unknown[]): QueryResult<{ changes: number; lastInsertRowid: number }> {
    try {
      if (!this.db) throw new Error('Database not initialized')
      const statement = this.db.prepare(sql)
      const result = params ? statement.run(...params) : statement.run()
      return { data: { changes: result.changes, lastInsertRowid: result.lastInsertRowid }, error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  /**
   * Get a single row
   */
  get<T>(sql: string, params?: unknown[]): QueryResult<T> {
    try {
      if (!this.db) throw new Error('Database not initialized')
      const statement = this.db.prepare(sql)
      const data = params ? statement.get(...params) : statement.get()
      return { data: data as T, error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  /**
   * Execute a transaction
   */
  transaction<T>(callback: TransactionCallback<T>): T {
    if (!this.db) throw new Error('Database not initialized')
    return this.db.transaction(callback)()
  }

  /**
   * Backup database to a file
   */
  backup(destination: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'))
        return
      }

      try {
        // Use SQLite backup API
        const backupDb = new Database(destination)
        this.db.backup(destination, (err) => {
          if (err) {
            reject(err)
          } else {
            backupDb.close()
            resolve()
          }
        })
      } catch (error) {
        reject(error)
      }
    })
  }

  /**
   * Close database connection
   */
  close(): void {
    if (this.db) {
      this.db.close()
      this.db = null
      console.log('Database connection closed')
    }
  }

  /**
   * Get raw database instance (for advanced operations)
   */
  getRawDatabase(): Database.Database | null {
    return this.db
  }

  /**
   * Check if database is connected
   */
  isConnected(): boolean {
    return this.db !== null
  }

  /**
   * Vacuum/reindex database
   */
  vacuum(): void {
    if (!this.db) throw new Error('Database not initialized')
    this.db.exec('VACUUM')
  }
}

// Singleton instance
let databaseInstance: SQLiteDatabase | null = null

export function getDatabase(config?: DatabaseConfig): SQLiteDatabase {
  if (!databaseInstance) {
    databaseInstance = new SQLiteDatabase(config)
    databaseInstance.initialize()
  }
  return databaseInstance
}

export function initializeDatabase(config?: DatabaseConfig): SQLiteDatabase {
  return getDatabase(config)
}

export { SQLiteDatabase, DEFAULT_DB_PATH }
export type { DatabaseConfig, QueryResult }
