/**
 * IPC Communication Types
 * Defines the message structures for Electron IPC communication
 */

// IPC Channel names
export enum IpcChannels {
  // Profile operations
  PROFILE_CREATE = 'profile:create',
  PROFILE_GET = 'profile:get',
  PROFILE_LIST = 'profile:list',
  PROFILE_UPDATE = 'profile:update',
  PROFILE_DELETE = 'profile:delete',
  PROFILE_START = 'profile:start',
  PROFILE_STOP = 'profile:stop',

  // Proxy operations
  PROXY_CREATE = 'proxy:create',
  PROXY_GET = 'proxy:get',
  PROXY_LIST = 'proxy:list',
  PROXY_UPDATE = 'proxy:update',
  PROXY_DELETE = 'proxy:delete',
  PROXY_VERIFY = 'proxy:verify',

  // Group operations
  GROUP_CREATE = 'group:create',
  GROUP_GET = 'group:get',
  GROUP_LIST = 'group:list',
  GROUP_UPDATE = 'group:update',
  GROUP_DELETE = 'group:delete',

  // Browser operations
  BROWSER_START = 'browser:start',
  BROWSER_STOP = 'browser:stop',
  BROWSER_GET_STATUS = 'browser:get-status',

  // Settings operations
  SETTINGS_GET = 'settings:get',
  SETTINGS_SET = 'settings:set',

  // App operations
  APP_QUIT = 'app:quit',
  APP_MINIMIZE = 'app:minimize',
  APP_MAXIMIZE = 'app:maximize',

  // Logger operations
  LOG_GET_RECENT = 'log:get-recent'
}

// Base IPC request structure
export interface IpcRequest<T = unknown> {
  channel: IpcChannels
  payload?: T
  id?: string
  timestamp?: number
}

// Base IPC response structure
export interface IpcResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  id?: string
}

// Profile IPC payload types
export interface ProfileCreatePayload {
  name: string
  fingerprint?: import('./profile').Fingerprint
  proxy?: import('./profile').ProxyConfig
  groupId?: string
}

export interface ProfileUpdatePayload {
  id: string
  name?: string
  fingerprint?: Partial<import('./profile').Fingerprint>
  proxy?: Partial<import('./profile').ProxyConfig>
  status?: import('./profile').ProfileStatus
}

export interface ProfileStartPayload {
  id: string
  headless?: boolean
}

export interface ProfileListPayload {
  page?: number
  pageSize?: number
  status?: import('./profile').ProfileStatus
  groupId?: string
}

// Proxy IPC payload types
export interface ProxyCreatePayload {
  protocol: import('./profile').ProxyProtocol
  host: string
  port: number
  username?: string
  password?: string
}

export interface ProxyUpdatePayload {
  id: string
  protocol?: import('./profile').ProxyProtocol
  host?: string
  port?: number
  username?: string
  password?: string
}

export interface ProxyVerifyPayload {
  id: string
}

// Group IPC payload types
export interface GroupCreatePayload {
  name: string
  description?: string
  color?: string
}

export interface GroupUpdatePayload {
  id: string
  name?: string
  description?: string
  color?: string
}

// Browser IPC payload types
export interface BrowserStartPayload {
  profileId: string
  headless?: boolean
  devTools?: boolean
}

// Settings IPC payload types
export interface SettingsGetPayload {
  key: string
}

export interface SettingsSetPayload {
  key: string
  value: string
}

// Browser instance info
export interface BrowserInstanceInfo {
  profileId: string
  port: number
  pid: number
  status: 'closed' | 'starting' | 'running' | 'closing' | 'crashed'
  startedAt?: Date
  error?: string
}

// Log entry
export interface LogEntry {
  level: 'info' | 'warn' | 'error' | 'debug'
  message: string
  timestamp: Date
  module?: string
}
