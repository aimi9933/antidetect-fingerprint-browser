/**
 * Database Schema Definitions and Migrations
 * 
 * This module contains all SQL schema definitions and migration logic
 * for the antidetect fingerprint browser database.
 */

// Schema version for migration tracking
export const SCHEMA_VERSION = 1

// SQL for creating schema_version table
export const CREATE_SCHEMA_VERSION_TABLE = `
  CREATE TABLE IF NOT EXISTS schema_version (
    version INTEGER PRIMARY KEY DEFAULT 1,
    migrated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`

// SQL for creating all application tables
export const CREATE_ALL_TABLES = `
  -- Users table (optional, for future authentication)
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE,
    password_hash TEXT,
    settings TEXT DEFAULT '{}',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )

  -- Proxies table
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

  -- Groups table
  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    color TEXT DEFAULT '#3B82F6',
    profile_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )

  -- Profiles table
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

  -- Profile-Group junction table (many-to-many)
  CREATE TABLE IF NOT EXISTS profile_groups (
    profile_id TEXT NOT NULL,
    group_id TEXT NOT NULL,
    PRIMARY KEY (profile_id, group_id),
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
  )

  -- Tasks table (for automation)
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

  -- Settings table
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT '{}',
    description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )

  -- Browser instances table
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
`

// Index creation SQL
export const CREATE_INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
  CREATE INDEX IF NOT EXISTS idx_profiles_group_id ON profiles(group_id);
  CREATE INDEX IF NOT EXISTS idx_proxies_is_alive ON proxies(is_alive);
  CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
  CREATE INDEX IF NOT EXISTS idx_browser_instances_profile_id ON browser_instances(profile_id);
  CREATE INDEX IF NOT EXISTS idx_browser_instances_status ON browser_instances(status);
`

// Drop all tables (for reset purposes)
export const DROP_ALL_TABLES = `
  DROP TABLE IF EXISTS browser_instances;
  DROP TABLE IF EXISTS profile_groups;
  DROP TABLE IF EXISTS tasks;
  DROP TABLE IF EXISTS settings;
  DROP TABLE IF EXISTS profiles;
  DROP TABLE IF EXISTS groups;
  DROP TABLE IF EXISTS proxies;
  DROP TABLE IF EXISTS users;
  DROP TABLE IF EXISTS schema_version;
`

// Migration definitions
export interface Migration {
  version: number
  up: string
  down: string
}

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    up: `
      ${CREATE_SCHEMA_VERSION_TABLE}
      ${CREATE_ALL_TABLES}
      ${CREATE_INDEXES}
      INSERT INTO schema_version (version) VALUES (1);
    `,
    down: DROP_ALL_TABLES
  }
]

// Helper function to get migration up script
export function getMigrationUp(fromVersion: number, toVersion: number): string {
  const migrations = MIGRATIONS.filter(m => m.version > fromVersion && m.version <= toVersion)
  return migrations.map(m => m.up).join('\n')
}

// Helper function to get migration down script
export function getMigrationDown(fromVersion: number, toVersion: number): string {
  const migrations = MIGRATIONS
    .filter(m => m.version <= fromVersion && m.version > toVersion)
    .sort((a, b) => b.version - a.version)
  return migrations.map(m => m.down).join('\n')
}
