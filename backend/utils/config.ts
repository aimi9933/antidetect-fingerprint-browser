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
    this.config = {
      port: parseInt(process.env.PORT || '3000', 10),
      host: process.env.HOST || '127.0.0.1',
      logLevel: process.env.VITE_LOG_LEVEL || 'info',
      nodeEnv: process.env.NODE_ENV || 'development',
      apiBaseUrl: process.env.VITE_API_BASE_URL || 'http://localhost:3000',
      sqliteDbPath: process.env.SQLITE_DB_PATH || './app-data/app.db',
    };
  }

  get(key: string, defaultValue?: any): any {
    return this.config[key] ?? defaultValue;
  }

  set(key: string, value: any): void {
    this.config[key] = value;
  }

  getPort(): number {
    return this.config.port;
  }

  getHost(): string {
    return this.config.host;
  }

  getLogLevel(): string {
    return this.config.logLevel;
  }

  getNodeEnv(): string {
    return this.config.nodeEnv;
  }

  isDevelopment(): boolean {
    return this.getNodeEnv() === 'development';
  }

  isProduction(): boolean {
    return this.getNodeEnv() === 'production';
  }
}

export const config = Config.getInstance();
