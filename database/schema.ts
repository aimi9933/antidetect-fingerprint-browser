/**
 * Database Schema Definitions
 * Contains all SQL table creation statements and migration versions
 */

export const SCHEMA_VERSION = 1;

export const SQL_TABLES = {
  // Schema version tracking table
  schemaVersion: `
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `,

  // Profiles table - stores browser profiles with fingerprints and proxies
  profiles: `
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      fingerprint TEXT NOT NULL,
      proxy TEXT,
      userDataDir TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'idle' CHECK(status IN ('idle', 'running', 'stopped')),
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
    CREATE INDEX IF NOT EXISTS idx_profiles_name ON profiles(name);
  `,

  // Proxies table - stores proxy configurations
  proxies: `
    CREATE TABLE IF NOT EXISTS proxies (
      id TEXT PRIMARY KEY,
      protocol TEXT NOT NULL CHECK(protocol IN ('http', 'socks5')),
      host TEXT NOT NULL,
      port INTEGER NOT NULL,
      username TEXT,
      password TEXT,
      verifyAt DATETIME,
      isAlive INTEGER DEFAULT 1,
      failureCount INTEGER DEFAULT 0,
      lastTestedAt DATETIME,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_proxies_protocol ON proxies(protocol);
    CREATE INDEX IF NOT EXISTS idx_proxies_host ON proxies(host);
    CREATE INDEX IF NOT EXISTS idx_proxies_isAlive ON proxies(isAlive);
  `,

  // Groups table - for organizing profiles into groups
  groups: `
    CREATE TABLE IF NOT EXISTS groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      color TEXT,
      profileCount INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `,

  // Profile-Groups relationship table (many-to-many)
  profileGroups: `
    CREATE TABLE IF NOT EXISTS profile_groups (
      profileId TEXT NOT NULL,
      groupId TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (profileId, groupId),
      FOREIGN KEY (profileId) REFERENCES profiles(id) ON DELETE CASCADE,
      FOREIGN KEY (groupId) REFERENCES groups(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_profileGroups_groupId ON profile_groups(groupId);
    CREATE INDEX IF NOT EXISTS idx_profileGroups_profileId ON profile_groups(profileId);
  `,

  // Users table (optional, for future authentication)
  users: `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      email TEXT UNIQUE,
      passwordHash TEXT NOT NULL,
      isActive INTEGER DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `,

  // Tasks table - for tracking automation tasks
  tasks: `
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      profileId TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'running', 'completed', 'failed')),
      config TEXT,
      result TEXT,
      error TEXT,
      startedAt DATETIME,
      completedAt DATETIME,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (profileId) REFERENCES profiles(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
    CREATE INDEX IF NOT EXISTS idx_tasks_profileId ON tasks(profileId);
  `,

  // Settings table - for application settings
  settings: `
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'string' CHECK(type IN ('string', 'number', 'boolean', 'json')),
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `
};

/**
 * Migration scripts to upgrade database schema
 */
export const MIGRATIONS: Record<number, string[]> = {
  1: [
    SQL_TABLES.schemaVersion,
    SQL_TABLES.profiles,
    SQL_TABLES.proxies,
    SQL_TABLES.groups,
    SQL_TABLES.profileGroups,
    SQL_TABLES.users,
    SQL_TABLES.tasks,
    SQL_TABLES.settings
  ]
  // Future migrations will be added here:
  // 2: [ALTER TABLE statements, etc.]
};

/**
 * Trigger definitions for automatic updates
 */
export const TRIGGERS = {
  updateProfileTimestamp: `
    CREATE TRIGGER IF NOT EXISTS update_profile_timestamp
    AFTER UPDATE ON profiles
    FOR EACH ROW
    BEGIN
      UPDATE profiles SET updatedAt = CURRENT_TIMESTAMP WHERE id = OLD.id;
    END;
  `,

  updateProxyTimestamp: `
    CREATE TRIGGER IF NOT EXISTS update_proxy_timestamp
    AFTER UPDATE ON proxies
    FOR EACH ROW
    BEGIN
      UPDATE proxies SET updatedAt = CURRENT_TIMESTAMP WHERE id = OLD.id;
    END;
  `,

  updateGroupTimestamp: `
    CREATE TRIGGER IF NOT EXISTS update_group_timestamp
    AFTER UPDATE ON groups
    FOR EACH ROW
    BEGIN
      UPDATE groups SET updatedAt = CURRENT_TIMESTAMP WHERE id = OLD.id;
    END;
  `,

  updateGroupProfileCount: `
    CREATE TRIGGER IF NOT EXISTS update_group_profile_count_insert
    AFTER INSERT ON profile_groups
    FOR EACH ROW
    BEGIN
      UPDATE groups
      SET profileCount = profileCount + 1
      WHERE id = NEW.groupId;
    END;

    CREATE TRIGGER IF NOT EXISTS update_group_profile_count_delete
    AFTER DELETE ON profile_groups
    FOR EACH ROW
    BEGIN
      UPDATE groups
      SET profileCount = profileCount - 1
      WHERE id = OLD.groupId;
    END;
  `,

  updateTaskTimestamp: `
    CREATE TRIGGER IF NOT EXISTS update_task_timestamp
    AFTER UPDATE ON tasks
    FOR EACH ROW
    BEGIN
      UPDATE tasks SET updatedAt = CURRENT_TIMESTAMP WHERE id = OLD.id;
    END;
  `,

  updateSettingTimestamp: `
    CREATE TRIGGER IF NOT EXISTS update_setting_timestamp
    AFTER UPDATE ON settings
    FOR EACH ROW
    BEGIN
      UPDATE settings SET updatedAt = CURRENT_TIMESTAMP WHERE key = OLD.key;
    END;
  `
};
