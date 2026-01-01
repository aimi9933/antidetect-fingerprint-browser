export const schemaVersion = 1;

export const createSchemaVersionTable = `
  CREATE TABLE IF NOT EXISTS schema_version (
    version INTEGER PRIMARY KEY,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    description TEXT
  );
`;

export const createProfilesTable = `
  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    fingerprint TEXT NOT NULL,
    proxy TEXT NOT NULL,
    user_data_dir TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'idle',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CHECK(status IN ('idle', 'running', 'stopped'))
  );
`;

export const createProxiesTable = `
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
`;

export const createGroupsTable = `
  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    color TEXT,
    profile_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

export const createProfileGroupsTable = `
  CREATE TABLE IF NOT EXISTS profile_groups (
    profile_id TEXT NOT NULL,
    group_id TEXT NOT NULL,
    PRIMARY KEY (profile_id, group_id),
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
  );
`;

export const createUsersTable = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

export const createTasksTable = `
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    config TEXT,
    result TEXT,
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE,
    CHECK(status IN ('pending', 'running', 'completed', 'failed'))
  );
`;

export const createSettingsTable = `
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

export const createIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);`,
  `CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON profiles(created_at);`,
  `CREATE INDEX IF NOT EXISTS idx_proxies_protocol ON proxies(protocol);`,
  `CREATE INDEX IF NOT EXISTS idx_proxies_is_alive ON proxies(is_alive);`,
  `CREATE INDEX IF NOT EXISTS idx_tasks_profile_id ON tasks(profile_id);`,
  `CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);`,
];

export const getAllTables = [
  createSchemaVersionTable,
  createProfilesTable,
  createProxiesTable,
  createGroupsTable,
  createProfileGroupsTable,
  createUsersTable,
  createTasksTable,
  createSettingsTable,
];

export const insertInitialSchemaVersion = `
  INSERT OR IGNORE INTO schema_version (version, description)
  VALUES (?, ?);
`;

export const getCurrentSchemaVersion = `
  SELECT version FROM schema_version ORDER BY version DESC LIMIT 1;
`;
