import { app } from 'electron';
import path from 'path';
import { promises as fs } from 'fs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export class Config {
  private static instance: Config;
  private config: Record<string, any> = {};

  private constructor() {
    this.loadConfig();
  }

  static getInstance(): Config {
    if (!Config.instance) {
      Config.instance = new Config();
    }
    return Config.instance;
  }

  private loadConfig(): void {
    // Load from environment variables
    this.config = {
      apiBaseUrl: process.env.VITE_API_BASE_URL || 'http://localhost:3000',
      logLevel: process.env.VITE_LOG_LEVEL || 'info',
      nodeEnv: process.env.NODE_ENV || 'development',
      sqliteDbPath: process.env.SQLITE_DB_PATH || this.getDefaultDbPath(),
    };
  }

  private getDefaultDbPath(): string {
    const userDataPath = app.getPath('userData');
    return path.join(userDataPath, 'app.db');
  }

  get(key: string, defaultValue?: any): any {
    return this.config[key] ?? defaultValue;
  }

  set(key: string, value: any): void {
    this.config[key] = value;
  }

  getApiBaseUrl(): string {
    return this.config.apiBaseUrl;
  }

  getLogLevel(): string {
    return this.config.logLevel;
  }

  getNodeEnv(): string {
    return this.config.nodeEnv;
  }

  getSqliteDbPath(): string {
    return this.config.sqliteDbPath;
  }

  getAppDataPath(): string {
    return app.getPath('userData');
  }

  getLogsPath(): string {
    return path.join(this.getAppDataPath(), 'logs');
  }

  isDevelopment(): boolean {
    return this.getNodeEnv() === 'development';
  }

  isProduction(): boolean {
    return this.getNodeEnv() === 'production';
  }
}

export const config = Config.getInstance();
