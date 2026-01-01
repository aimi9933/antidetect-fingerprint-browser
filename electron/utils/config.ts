import { app } from 'electron';
import path from 'path';
import { promises as fs } from 'fs';
import dotenv from 'dotenv';

class Config {
  private config: Map<string, string> = new Map();
  private configFilePath: string;

  constructor() {
    const userDataPath = app.getPath('userData');
    this.configFilePath = path.join(userDataPath, 'config.env');

    this.loadConfig();
  }

  private async loadConfig(): Promise<void> {
    // Load from .env file if it exists (development)
    const envPath = path.join(process.cwd(), '.env');
    try {
      const envExists = await fs.access(envPath).then(() => true).catch(() => false);
      if (envExists) {
        dotenv.config({ path: envPath });
      }
    } catch (error) {
      // Ignore error
    }

    // Load from user config file
    try {
      const configExists = await fs
        .access(this.configFilePath)
        .then(() => true)
        .catch(() => false);

      if (configExists) {
        const configContent = await fs.readFile(this.configFilePath, 'utf-8');
        const parsed = dotenv.parse(configContent);
        for (const [key, value] of Object.entries(parsed)) {
          this.config.set(key, value);
        }
      }
    } catch (error) {
      // Ignore error, will use defaults
    }

    // Load from environment variables
    for (const [key, value] of Object.entries(process.env)) {
      if (value !== undefined && !this.config.has(key)) {
        this.config.set(key, value);
      }
    }

    // Set defaults
    this.setDefaults();
  }

  private setDefaults(): void {
    const defaults: Record<string, string> = {
      NODE_ENV: 'development',
      VITE_API_BASE_URL: 'http://localhost:3000',
      VITE_LOG_LEVEL: 'debug',
      SQLITE_DB_PATH: path.join(app.getPath('userData'), 'app.db'),
      APP_NAME: 'AntiDetect Browser',
      APP_VERSION: '0.1.0',
    };

    for (const [key, value] of Object.entries(defaults)) {
      if (!this.config.has(key)) {
        this.config.set(key, value);
      }
    }
  }

  get(key: string): string {
    const value = this.config.get(key);
    if (value === undefined) {
      throw new Error(`Configuration key '${key}' not found`);
    }
    return value;
  }

  getOptional(key: string): string | undefined {
    return this.config.get(key);
  }

  set(key: string, value: string): void {
    this.config.set(key, value);
  }

  getNumber(key: string): number {
    const value = this.get(key);
    const num = parseInt(value, 10);
    if (isNaN(num)) {
      throw new Error(`Configuration key '${key}' is not a valid number: ${value}`);
    }
    return num;
  }

  getBoolean(key: string): boolean {
    const value = this.get(key).toLowerCase();
    if (value === 'true' || value === '1' || value === 'yes') {
      return true;
    }
    if (value === 'false' || value === '0' || value === 'no') {
      return false;
    }
    throw new Error(`Configuration key '${key}' is not a valid boolean: ${value}`);
  }

  getJson<T = any>(key: string): T {
    const value = this.get(key);
    try {
      return JSON.parse(value) as T;
    } catch (error) {
      throw new Error(`Configuration key '${key}' is not valid JSON: ${value}`);
    }
  }

  isDevelopment(): boolean {
    return this.get('NODE_ENV') === 'development';
  }

  isProduction(): boolean {
    return this.get('NODE_ENV') === 'production';
  }

  getAppName(): string {
    return this.get('APP_NAME');
  }

  getAppVersion(): string {
    return this.get('APP_VERSION');
  }

  getApiBaseUrl(): string {
    return this.get('VITE_API_BASE_URL');
  }

  getLogLevel(): string {
    return this.get('VITE_LOG_LEVEL');
  }

  getDatabasePath(): string {
    return path.resolve(this.get('SQLITE_DB_PATH'));
  }

  getAppDataPath(): string {
    return app.getPath('userData');
  }

  getLogsPath(): string {
    return path.join(app.getPath('userData'), 'logs');
  }

  async save(): Promise<void> {
    try {
      const lines: string[] = [];
      for (const [key, value] of this.config.entries()) {
        // Only save user-configurable values, not all environment variables
        if (this.isUserConfigurable(key)) {
          lines.push(`${key}=${value}`);
        }
      }

      const userDataPath = app.getPath('userData');
      await fs.mkdir(userDataPath, { recursive: true });
      await fs.writeFile(this.configFilePath, lines.join('\n'));
    } catch (error) {
      console.error('Failed to save configuration:', error);
      throw error;
    }
  }

  private isUserConfigurable(key: string): boolean {
    const userConfigurableKeys = [
      'VITE_API_BASE_URL',
      'VITE_LOG_LEVEL',
      'SQLITE_DB_PATH',
    ];
    return userConfigurableKeys.includes(key);
  }

  getAll(): Record<string, string> {
    const obj: Record<string, string> = {};
    for (const [key, value] of this.config.entries()) {
      obj[key] = value;
    }
    return obj;
  }

  async reload(): Promise<void> {
    this.config.clear();
    await this.loadConfig();
  }
}

// Singleton instance
const config = new Config();
export default config;
