/**
 * Configuration Management
 * Handles application configuration, environment variables, and paths
 */

import path from 'path'
import fs from 'fs'
import dotenv from 'dotenv'

// Environment variable defaults
const DEFAULTS = {
  VITE_API_BASE_URL: 'http://localhost:3000',
  VITE_APP_NAME: 'Antidetect Browser',
  VITE_LOG_LEVEL: 'info',
  SQLITE_DB_PATH: './app-data/app.db',
  NODE_ENV: 'development',
  ELECTRON_DISABLE_SANDBOX: 'false'
}

// Type for config values
type ConfigValue = string | number | boolean | undefined

class ConfigManager {
  private static instance: ConfigManager
  private config: Map<string, ConfigValue> = new Map()
  private configPath: string

  private constructor() {
    this.configPath = path.resolve(process.cwd(), '.env')
    this.loadConfig()
  }

  /**
   * Get singleton instance
   */
  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager()
    }
    return ConfigManager.instance
  }

  /**
   * Load configuration from .env file and environment variables
   */
  private loadConfig(): void {
    // Load .env file if exists
    if (fs.existsSync(this.configPath)) {
      const envConfig = dotenv.parse(fs.readFileSync(this.configPath))
      for (const [key, value] of Object.entries(envConfig)) {
        this.config.set(key, value)
      }
    }

    // Apply defaults for missing values
    for (const [key, value] of Object.entries(DEFAULTS)) {
      if (!this.config.has(key)) {
        this.config.set(key, value)
      }
    }
  }

  /**
   * Get a configuration value
   */
  get<T extends ConfigValue>(key: string, defaultValue?: T): T {
    const value = this.config.get(key) as T
    if (value === undefined && defaultValue !== undefined) {
      return defaultValue
    }
    return value
  }

  /**
   * Set a configuration value (runtime only, not persisted)
   */
  set(key: string, value: ConfigValue): void {
    this.config.set(key, value)
  }

  /**
   * Get all configuration
   */
  getAll(): Record<string, ConfigValue> {
    return Object.fromEntries(this.config)
  }

  /**
   * Get API base URL
   */
  getApiBaseUrl(): string {
    return this.get('VITE_API_BASE_URL', 'http://localhost:3000')
  }

  /**
   * Get log level
   */
  getLogLevel(): string {
    return this.get('VITE_LOG_LEVEL', 'info')
  }

  /**
   * Get database path
   */
  getDatabasePath(): string {
    const dbPath = this.get('SQLITE_DB_PATH', './app-data/app.db')
    // Convert to absolute path
    if (path.isAbsolute(dbPath)) {
      return dbPath
    }
    return path.resolve(process.cwd(), dbPath)
  }

  /**
   * Get application data directory
   */
  getAppDataDir(): string {
    const dbPath = this.getDatabasePath()
    return path.dirname(dbPath)
  }

  /**
   * Get environment
   */
  getNodeEnv(): string {
    return this.get('NODE_ENV', 'development')
  }

  /**
   * Check if development mode
   */
  isDevelopment(): boolean {
    return this.getNodeEnv() === 'development'
  }

  /**
   * Check if production mode
   */
  isProduction(): boolean {
    return this.getNodeEnv() === 'production'
  }

  /**
   * Get user data directory for browser profiles
   */
  getUserDataDir(profileId?: string): string {
    const appDataDir = this.getAppDataDir()
    const profilesDir = path.join(appDataDir, 'profiles')
    
    if (profileId) {
      return path.join(profilesDir, profileId)
    }
    
    return profilesDir
  }

  /**
   * Get logs directory
   */
  getLogsDir(): string {
    const logsDir = path.join(this.getAppDataDir(), 'logs')
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true })
    }
    return logsDir
  }

  /**
   * Get temporary directory
   */
  getTempDir(): string {
    return path.join(this.getAppDataDir(), 'temp')
  }

  /**
   * Ensure required directories exist
   */
  ensureDirectories(): void {
    const dirs = [
      this.getAppDataDir(),
      this.getLogsDir(),
      this.getUserDataDir(),
      this.getTempDir()
    ]
    
    for (const dir of dirs) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
    }
  }

  /**
   * Reload configuration from file
   */
  reload(): void {
    this.config.clear()
    this.loadConfig()
  }
}

// Export singleton instance
export const config = ConfigManager.getInstance()

// Export class for testing
export { ConfigManager }

export type { ConfigValue }
