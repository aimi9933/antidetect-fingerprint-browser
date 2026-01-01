/**
 * Database schema definitions and version management
 */

export const SCHEMA_VERSION = 1;

/**
 * SQL statements to create all tables
 */
export const CREATE_TABLES_SQL = `
  -- Schema version tracking
  CREATE TABLE IF NOT EXISTS schema_version (
    version INTEGER PRIMARY KEY,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    description TEXT
  );

  -- Profiles table
  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    fingerprint TEXT NOT NULL,
    proxy TEXT NOT NULL,
    user_data_dir TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'idle',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CHECK(status IN ('idle', 'running', 'stopped'))
  );

  -- Proxies table
  CREATE TABLE IF NOT EXISTS proxies (
    id TEXT PRIMARY KEY,
    protocol TEXT NOT NULL,
    host TEXT NOT NULL,
    port INTEGER NOT NULL,
    username TEXT,
    password TEXT,
    verify_at DATETIME,
    is_alive INTEGER DEFAULT 0,
    failure_count INTEGER DEFAULT 0,
    last_tested_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CHECK(protocol IN ('http', 'socks5'))
  );

  -- Groups table
  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    color TEXT,
    profile_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Profile-Groups many-to-many relationship
  CREATE TABLE IF NOT EXISTS profile_groups (
    profile_id TEXT NOT NULL,
    group_id TEXT NOT NULL,
    PRIMARY KEY (profile_id, group_id),
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
  );

  -- Users table (for future authentication)
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    email TEXT UNIQUE,
    password_hash TEXT,
    role TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CHECK(role IN ('admin', 'user'))
  );

  -- Tasks table (for automation)
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    config TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    scheduled_at DATETIME,
    started_at DATETIME,
    completed_at DATETIME,
    result TEXT,
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    CHECK(status IN ('pending', 'running', 'completed', 'failed', 'cancelled'))
  );

  -- Settings table (application-wide settings)
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'string',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CHECK(type IN ('string', 'number', 'boolean', 'json'))
  );

  -- Create indexes for better query performance
  CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
  CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON profiles(created_at);
  CREATE INDEX IF NOT EXISTS idx_proxies_protocol ON proxies(protocol);
  CREATE INDEX IF NOT EXISTS idx_proxies_is_alive ON proxies(is_alive);
  CREATE INDEX IF NOT EXISTS idx_tasks_profile_id ON tasks(profile_id);
  CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
  CREATE INDEX IF NOT EXISTS idx_tasks_scheduled_at ON tasks(scheduled_at);
`;

/**
 * Migration scripts
 * Each migration is a function that takes a database connection and applies the migration
 */
export const migrations = {
  1: async (db: any) => {
    // Initial schema creation
    db.exec(CREATE_TABLES_SQL);
    
    // Set initial schema version
    db.prepare(
      'INSERT INTO schema_version (version, description) VALUES (?, ?)'
    ).run(SCHEMA_VERSION, 'Initial schema creation');
  }
};

/**
 * Get current schema version
 */
export function getCurrentSchemaVersion(db: any): number {
  const result = db.prepare('SELECT MAX(version) as version FROM schema_version').get();
  return result?.version || 0;
}

/**
 * Apply pending migrations
 */
export async function applyMigrations(db: any): Promise<void> {
  const currentVersion = getCurrentSchemaVersion(db);
  
  for (const [version, migration] of Object.entries(migrations)) {
    const versionNum = parseInt(version);
    if (versionNum > currentVersion) {
      console.log(`Applying migration ${versionNum}...`);
      await migration(db);
      console.log(`Migration ${versionNum} applied successfully`);
    }
  }
}
