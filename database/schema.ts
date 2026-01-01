export interface Profile {
  id: string;
  name: string;
  fingerprint: Fingerprint;
  proxy: ProxyConfig;
  userDataDir: string;
  status: 'idle' | 'running' | 'stopped';
  createdAt: Date;
  updatedAt: Date;
}

export interface Fingerprint {
  userAgent: string;
  screenResolution: [number, number];
  timezone: string;
  language: string;
  hardwareConcurrency: number;
  deviceMemory: number;
  platformName: string;
  canvasFingerprint: string;
  webglRenderer: string;
  audioContext: { sampleRate: number; channels: number };
  fonts: string[];
  acceptLanguage: string;
  referrerPolicy: string;
  cookiePolicy: string;
  webrtcIPHandling: 'default' | 'mangle_all' | 'mangle_local';
  [key: string]: any;
}

export interface ProxyConfig {
  protocol: 'http' | 'socks5' | 'none';
  host: string;
  port: number;
  username?: string;
  password?: string;
  verifyAt?: Date;
  isAlive?: boolean;
}

export interface Proxy {
  id: string;
  protocol: 'http' | 'socks5';
  host: string;
  port: number;
  username?: string;
  password?: string;
  verifyAt?: Date;
  isAlive?: boolean;
  failureCount?: number;
  lastTestedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  color?: string;
  profileCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProfileGroup {
  profileId: string;
  groupId: string;
}

export interface User {
  id: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  type: 'automation' | 'batch' | 'scheduled';
  status: 'pending' | 'running' | 'completed' | 'failed';
  profileId: string;
  config: Record<string, any>;
  result?: Record<string, any>;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export interface Setting {
  key: string;
  value: string;
  updatedAt: Date;
}

export const createTablesSQL = `
  -- Schema version table for migrations
  CREATE TABLE IF NOT EXISTS schema_version (
    version INTEGER PRIMARY KEY,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Profiles table
  CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    fingerprint TEXT NOT NULL,
    proxy TEXT NOT NULL,
    userDataDir TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'idle' CHECK(status IN ('idle', 'running', 'stopped')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Proxies table
  CREATE TABLE IF NOT EXISTS proxies (
    id TEXT PRIMARY KEY,
    protocol TEXT NOT NULL CHECK(protocol IN ('http', 'socks5')),
    host TEXT NOT NULL,
    port INTEGER NOT NULL,
    username TEXT,
    password TEXT,
    verifyAt DATETIME,
    isAlive INTEGER DEFAULT 0,
    failureCount INTEGER DEFAULT 0,
    lastTestedAt DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Groups table
  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    color TEXT,
    profileCount INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Profile_Groups junction table
  CREATE TABLE IF NOT EXISTS profile_groups (
    profileId TEXT NOT NULL,
    groupId TEXT NOT NULL,
    PRIMARY KEY (profileId, groupId),
    FOREIGN KEY (profileId) REFERENCES profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (groupId) REFERENCES groups(id) ON DELETE CASCADE
  );

  -- Users table (for authentication, optional)
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Tasks table
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK(type IN ('automation', 'batch', 'scheduled')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'running', 'completed', 'failed')),
    profileId TEXT NOT NULL,
    config TEXT NOT NULL,
    result TEXT,
    error TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    startedAt DATETIME,
    completedAt DATETIME,
    FOREIGN KEY (profileId) REFERENCES profiles(id) ON DELETE CASCADE
  );

  -- Settings table
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Create indexes for better performance
  CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
  CREATE INDEX IF NOT EXISTS idx_profiles_createdAt ON profiles(createdAt);
  CREATE INDEX IF NOT EXISTS idx_proxies_protocol ON proxies(protocol);
  CREATE INDEX IF NOT EXISTS idx_proxies_isAlive ON proxies(isAlive);
  CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
  CREATE INDEX IF NOT EXISTS idx_tasks_profileId ON tasks(profileId);
  CREATE INDEX IF NOT EXISTS idx_tasks_createdAt ON tasks(createdAt);
`;

export const migrations: Record<number, string> = {
  1: createTablesSQL,
};

export const currentSchemaVersion = 1;
