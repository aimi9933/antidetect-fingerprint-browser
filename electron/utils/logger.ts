import { app } from 'electron';
import path from 'path';
import { promises as fs } from 'fs';
import { config } from './config.js';

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
}

export class Logger {
  private static instance: Logger;
  private logLevel: LogLevel = LogLevel.INFO;
  private logFilePath: string | null = null;

  private constructor() {
    this.logLevel = this.parseLogLevel(config.getLogLevel());
    this.initializeLogFile();
  }

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private parseLogLevel(level: string): LogLevel {
    const normalizedLevel = level.toUpperCase();
    switch (normalizedLevel) {
      case 'ERROR':
        return LogLevel.ERROR;
      case 'WARN':
        return LogLevel.WARN;
      case 'INFO':
        return LogLevel.INFO;
      case 'DEBUG':
        return LogLevel.DEBUG;
      default:
        return LogLevel.INFO;
    }
  }

  private async initializeLogFile(): Promise<void> {
    try {
      const logsPath = config.getLogsPath();
      await fs.mkdir(logsPath, { recursive: true });

      const date = new Date().toISOString().split('T')[0];
      this.logFilePath = path.join(logsPath, `app-${date}.log`);
    } catch (error) {
      console.error('Failed to initialize log file:', error);
    }
  }

  private async writeToFile(level: string, message: string, data?: any): Promise<void> {
    if (!this.logFilePath) return;

    try {
      const timestamp = new Date().toISOString();
      const logEntry = `[${timestamp}] [${level}] ${message}${
        data ? ` ${JSON.stringify(data)}` : ''
      }\n`;

      await fs.appendFile(this.logFilePath, logEntry);
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
  }

  error(message: string, data?: any): void {
    if (this.logLevel >= LogLevel.ERROR) {
      console.error(`[ERROR] ${message}`, data || '');
      this.writeToFile('ERROR', message, data).catch(() => {});
    }
  }

  warn(message: string, data?: any): void {
    if (this.logLevel >= LogLevel.WARN) {
      console.warn(`[WARN] ${message}`, data || '');
      this.writeToFile('WARN', message, data).catch(() => {});
    }
  }

  info(message: string, data?: any): void {
    if (this.logLevel >= LogLevel.INFO) {
      console.info(`[INFO] ${message}`, data || '');
      this.writeToFile('INFO', message, data).catch(() => {});
    }
  }

  debug(message: string, data?: any): void {
    if (this.logLevel >= LogLevel.DEBUG) {
      console.debug(`[DEBUG] ${message}`, data || '');
      this.writeToFile('DEBUG', message, data).catch(() => {});
    }
  }

  setLogLevel(level: LogLevel | string): void {
    this.logLevel = typeof level === 'string' ? this.parseLogLevel(level) : level;
  }
}

export const logger = Logger.getInstance();
