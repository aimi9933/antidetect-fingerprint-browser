/**
 * Browser Types
 * Defines structures for browser instances and configuration
 */

// Browser instance status
export type BrowserInstanceStatus = 
  | 'closed'
  | 'starting'
  | 'running'
  | 'closing'
  | 'crashed'

// Browser instance database entity
export interface BrowserInstance {
  id: string
  profileId: string
  port?: number | null
  pid?: number | null
  status: BrowserInstanceStatus
  startedAt?: Date | string | null
  closedAt?: Date | string | null
  error?: string | null
  createdAt: Date | string
}

// Browser configuration
export interface BrowserConfig {
  headless?: boolean
  devTools?: boolean
  args?: string[]
  userDataDir?: string
  width?: number
  height?: number
  proxy?: import('./proxy').ProxyConfig
  fingerprint?: import('./fingerprint').Fingerprint
}

// Browser launch options (combines config with required fields)
export interface BrowserLaunchOptions extends BrowserConfig {
  profileId: string
}

// Browser window bounds
export interface BrowserBounds {
  x: number
  y: number
  width: number
  height: number
}

// Browser process info
export interface BrowserProcessInfo {
  pid: number
  port: number
  profileId: string
  startedAt: Date
}

// Browser navigation state
export interface BrowserNavigationState {
  url: string
  title: string
  favicon?: string
  canGoBack: boolean
  canGoForward: boolean
}

// Browser storage info
export interface BrowserStorageInfo {
  size: number
  quota: number
  percentUsed: number
}
