export const SCHEMA = {
  profiles: `
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      fingerprint TEXT NOT NULL,
      proxy TEXT NOT NULL,
      userDataDir TEXT NOT NULL,
      status TEXT DEFAULT 'idle',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `,
  proxies: `
    CREATE TABLE IF NOT EXISTS proxies (
      id TEXT PRIMARY KEY,
      protocol TEXT NOT NULL,
      host TEXT NOT NULL,
      port INTEGER NOT NULL,
      username TEXT,
      password TEXT,
      verifyAt DATETIME,
      isAlive BOOLEAN DEFAULT 0,
      failureCount INTEGER DEFAULT 0,
      lastTestedAt DATETIME,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `,
  groups: `
    CREATE TABLE IF NOT EXISTS groups (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      color TEXT,
      profileCount INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `,
  profile_groups: `
    CREATE TABLE IF NOT EXISTS profile_groups (
      profileId TEXT,
      groupId TEXT,
      PRIMARY KEY (profileId, groupId),
      FOREIGN KEY (profileId) REFERENCES profiles(id) ON DELETE CASCADE,
      FOREIGN KEY (groupId) REFERENCES groups(id) ON DELETE CASCADE
    )
  `,
  schema_version: `
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY,
      appliedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `
};

export const INITIAL_VERSION = 1;
