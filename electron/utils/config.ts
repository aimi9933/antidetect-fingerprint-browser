import path from 'path';
import fs from 'fs';
import { app } from 'electron';
import dotenv from 'dotenv';

/**
 * Configuration management utility
 */
export class ConfigManager {
  private config: Record<string, any> = {};
  private envFilePath: string;
  private userDataPath: string;

  constructor(envFilePath?: string) {
    this.userDataPath = app.getPath('userData');
    this.envFilePath = envFilePath || path.join(app.getAppPath(), '.env');

    this.loadEnvFile();
    this.loadConfigFromEnv();
  }

  /**
   * Load environment file
   */
  private loadEnvFile(): void {
    if (fs.existsSync(this.envFilePath)) {
      dotenv.config({ path: this.envFilePath });
    }
  }

  /**
   * Load configuration from environment variables
   */
  private loadConfigFromEnv(): void {
    this.config = {
      // API configuration
      apiBaseUrl: process.env.VITE_API_BASE_URL || 'http://localhost:3000',

      // Logging
      logLevel: process.env.VITE_LOG_LEVEL || 'info',

      // Database
      sqliteDbPath: process.env.SQLITE_DB_PATH || path.join(this.userDataPath, 'app.db'),

      // Environment
      nodeEnv: process.env.NODE_ENV || 'development',

      // Application
      appName: process.env.APP_NAME || 'AntiDetect Browser',
      appVersion: process.env.APP_VERSION || '0.1.0'
    };
  }

  /**
   * Get configuration value by key
   */
  get<T = any>(key: string, defaultValue?: T): T {
    return this.config[key] !== undefined ? this.config[key] : defaultValue;
  }

  /**
   * Set configuration value
   */
  set(key: string, value: any): void {
    this.config[key] = value;
  }

  /**
   * Get all configuration
   */
  getAll(): Record<string, any> {
    return { ...this.config };
  }

  /**
   * Get user data directory
   */
  getUserDataPath(): string {
    return this.userDataPath;
  }

  /**
   * Get SQLite database path
   */
  getDatabasePath(): string {
    return this.get<string>('sqliteDbPath', path.join(this.userDataPath, 'app.db'));
  }

  /**
   * Get log directory path
   */
  getLogPath(): string {
    return path.join(this.userDataPath, 'logs');
  }

  /**
   * Get cache directory path
   */
  getCachePath(): string {
    return path.join(this.userDataPath, 'cache');
  }

  /**
   * Get temp directory path
   */
  getTempPath(): string {
    return path.join(this.userDataPath, 'temp');
  }

  /**
   * Ensure all necessary directories exist
   */
  ensureDirectories(): void {
    const directories = [
      this.userDataPath,
      this.getDatabasePath().replace(path.basename(this.getDatabasePath()), ''),
      this.getLogPath(),
      this.getCachePath(),
      this.getTempPath()
    ];

    for (const dir of directories) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  }

  /**
   * Check if running in development mode
   */
  isDevelopment(): boolean {
    return this.get<string>('nodeEnv', 'development') === 'development';
  }

  /**
   * Check if running in production mode
   */
  isProduction(): boolean {
    return !this.isDevelopment();
  }

  /**
   * Get API base URL
   */
  getApiBaseUrl(): string {
    return this.get<string>('apiBaseUrl', 'http://localhost:3000');
  }

  /**
   * Get log level
   */
  getLogLevel(): string {
    return this.get<string>('logLevel', 'info');
  }

  /**
   * Get application name
   */
  getAppName(): string {
    return this.get<string>('appName', 'AntiDetect Browser');
  }

  /**
   * Get application version
   */
  getAppVersion(): string {
    return this.get<string>('appVersion', '0.1.0');
  }

  /**
   * Write configuration to .env file
   */
  saveToEnv(): void {
    const envLines: string[] = [];

    for (const [key, value] of Object.entries(this.config)) {
      envLines.push(`${key.toUpperCase()}=${value}`);
    }

    fs.writeFileSync(this.envFilePath, envLines.join('\n'));
  }
}

/**
 * Default configuration manager instance
 */
let defaultConfigManager: ConfigManager | null = null;

/**
 * Get or create default config manager instance
 */
export function getConfigManager(envFilePath?: string): ConfigManager {
  if (!defaultConfigManager) {
    defaultConfigManager = new ConfigManager(envFilePath);
  }
  return defaultConfigManager;
}

/**
 * Initialize config manager with custom env file path
 */
export function initConfigManager(envFilePath: string): ConfigManager {
  defaultConfigManager = new ConfigManager(envFilePath);
  return defaultConfigManager;
}
