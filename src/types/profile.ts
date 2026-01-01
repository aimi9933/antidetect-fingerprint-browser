/**
 * Profile Types
 * Defines the structure for browser profiles and related data
 */

// Profile status enum
export enum ProfileStatus {
  IDLE = 'idle',
  RUNNING = 'running',
  STOPPED = 'stopped'
}

// WebRTC IP handling policy
export enum WebRtcIPHandling {
  DEFAULT = 'default',
  MANGLE_ALL = 'mangle_all',
  MANGLE_LOCAL = 'mangle_local'
}

// Proxy protocol
export enum ProxyProtocol {
  HTTP = 'http',
  SOCKS5 = 'socks5',
  NONE = 'none'
}

// Complete fingerprint configuration
export interface Fingerprint {
  userAgent: string
  screenResolution: [number, number]
  timezone: string
  language: string
  hardwareConcurrency: number
  deviceMemory: number
  platformName: string
  canvasFingerprint: string
  webglRenderer: string
  audioContext: {
    sampleRate: number
    channels: number
  }
  fonts: string[]
  acceptLanguage: string
  referrerPolicy: string
  cookiePolicy: string
  webrtcIPHandling: WebRtcIPHandling
  [key: string]: unknown
}

// Proxy configuration
export interface ProxyConfig {
  protocol: ProxyProtocol
  host: string
  port: number
  username?: string
  password?: string
  verifyAt?: Date
  isAlive?: boolean
}

// Database profile entity
export interface Profile {
  id: string
  name: string
  fingerprint: Fingerprint | string
  proxy: ProxyConfig | string
  userDataDir: string
  status: ProfileStatus
  groupId?: string | null
  createdAt: Date | string
  updatedAt: Date | string
}

// Profile creation input
export interface CreateProfileInput {
  name: string
  fingerprint?: Partial<Fingerprint>
  proxy?: Partial<ProxyConfig>
  groupId?: string
}

// Profile update input
export interface UpdateProfileInput {
  name?: string
  fingerprint?: Partial<Fingerprint>
  proxy?: Partial<ProxyConfig>
  status?: ProfileStatus
  groupId?: string
}

// Profile with relations (for API responses)
export interface ProfileWithRelations extends Profile {
  group?: Group
  browserInstance?: BrowserInstance
}

// Profile list response
export interface ProfileListResponse {
  profiles: Profile[]
  total: number
  page: number
  pageSize: number
}

// Profile filter options
export interface ProfileFilter {
  status?: ProfileStatus
  groupId?: string
  search?: string
  page?: number
  pageSize?: number
}
