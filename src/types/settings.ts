/**
 * Settings Types
 * Defines structures for application settings
 */

// Settings value can be any serializable value
export type SettingsValue = string | number | boolean | object | null

// Database settings entity
export interface Settings {
  key: string
  value: SettingsValue
  description?: string | null
  updatedAt: Date | string
}

// Application settings namespace
export interface AppSettings {
  // General
  theme: 'light' | 'dark' | 'system'
  language: string
  startupPage: 'dashboard' | 'profiles' | 'proxies' | 'tasks'
  
  // Browser
  defaultHeadless: boolean
  defaultDevTools: boolean
  defaultWidth: number
  defaultHeight: number
  
  // Proxy
  autoVerifyProxies: boolean
  proxyVerifyTimeout: number
  
  // System
  autoStart: boolean
  minimizeToTray: boolean
  closeToTray: boolean
  
  // Advanced
  debugMode: boolean
  logLevel: 'debug' | 'info' | 'warn' | 'error'
  maxConcurrentBrowsers: number
}

// Settings update input
export interface SettingsUpdateInput {
  key: string
  value: SettingsValue
}

// Settings category for UI organization
export interface SettingsCategory {
  name: string
  key: string
  description?: string
  settings: SettingsDefinition[]
}

// Settings definition for UI generation
export interface SettingsDefinition {
  key: string
  label: string
  type: 'text' | 'number' | 'boolean' | 'select' | 'password'
  defaultValue: SettingsValue
  options?: { label: string; value: SettingsValue }[]
  validation?: {
    required?: boolean
    min?: number
    max?: number
    pattern?: string
  }
  description?: string
}
