import { readFileSync, existsSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface Config {
  apiBaseUrl: string;
  logLevel: string;
  sqliteDbPath: string;
  nodeEnv: string;
  appDataDir: string;
}

class ConfigManager {
  private config: Config | null = null;
  private envPath: string;

  constructor() {
    this.envPath = join(__dirname, '../../.env');
  }

  async load(): Promise<Config> {
    if (this.config) {
      return this.config;
    }

    if (existsSync(this.envPath)) {
      dotenv.config({ path: this.envPath });
    }

    const appDataDir = process.env.APP_DATA_DIR || join(__dirname, '../../app-data');

    this.config = {
      apiBaseUrl: process.env.VITE_API_BASE_URL || 'http://localhost:3000',
      logLevel: process.env.VITE_LOG_LEVEL || 'debug',
      sqliteDbPath: process.env.SQLITE_DB_PATH || join(appDataDir, 'app.db'),
      nodeEnv: process.env.NODE_ENV || 'development',
      appDataDir,
    };

    return this.config;
  }

  get<K extends keyof Config>(key: K): Config[K] {
    if (!this.config) {
      throw new Error('Configuration not loaded. Call load() first.');
    }
    return this.config[key];
  }

  getAll(): Config {
    if (!this.config) {
      throw new Error('Configuration not loaded. Call load() first.');
    }
    return this.config;
  }

  set<K extends keyof Config>(key: K, value: Config[K]): void {
    if (!this.config) {
      throw new Error('Configuration not loaded. Call load() first.');
    }
    this.config[key] = value;
  }

  reload(): Promise<Config> {
    this.config = null;
    return this.load();
  }
}

export const config = new ConfigManager();
