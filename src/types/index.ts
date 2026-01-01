/**
 * Core type definitions for the anti-detect browser application
 */

/**
 * Fingerprint configuration for browser fingerprint spoofing
 */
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
  audioContext: {
    sampleRate: number;
    channels: number;
  };
  fonts: string[];
  acceptLanguage: string;
  referrerPolicy: string;
  cookiePolicy: string;
  webrtcIPHandling: 'default' | 'mangle_all' | 'mangle_local';
  [key: string]: any; // Other custom parameters
}

/**
 * Proxy configuration
 */
export interface ProxyConfig {
  protocol: 'http' | 'socks5' | 'none';
  host: string;
  port: number;
  username?: string;
  password?: string;
  verifyAt?: Date;
  isAlive?: boolean;
}

/**
 * Profile entity
 */
export interface Profile {
  id: string; // UUID
  name: string; // Profile name (unique)
  fingerprint: Fingerprint; // JSON fingerprint data
  proxy: ProxyConfig; // JSON proxy configuration
  userDataDir: string; // User data directory path
  status: 'idle' | 'running' | 'stopped';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Proxy entity
 */
export interface Proxy {
  id: string; // UUID
  protocol: 'http' | 'socks5';
  host: string;
  port: number;
  username?: string;
  password?: string;
  verifyAt?: Date;
  isAlive?: boolean;
  failureCount?: number; // Consecutive failure count
  lastTestedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Group entity
 */
export interface Group {
  id: string;
  name: string;
  description?: string;
  color?: string;
  profileCount: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Profile-Group relationship (many-to-many)
 */
export interface ProfileGroup {
  profileId: string;
  groupId: string;
}

/**
 * User entity
 */
export interface User {
  id: string;
  username: string;
  email?: string;
  passwordHash?: string;
  role: 'admin' | 'user';
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Task entity
 */
export interface Task {
  id: string;
  profileId: string;
  name: string;
  type: string;
  config: Record<string, any>;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  scheduledAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  result?: any;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Setting entity
 */
export interface Setting {
  key: string;
  value: string;
  type: 'string' | 'number' | 'boolean' | 'json';
  updatedAt: Date;
}

/**
 * API Response wrapper
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  timestamp: string;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
