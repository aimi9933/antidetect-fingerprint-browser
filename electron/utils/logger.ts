import { app } from 'electron';
import path from 'path';
import { promises as fs } from 'fs';

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

class Logger {
  private logLevel: LogLevel;
  private logDir: string;
  private logFilePath: string;

  constructor() {
    const envLevel = process.env.VITE_LOG_LEVEL?.toUpperCase();
    this.logLevel = this.parseLogLevel(envLevel);

    const userDataPath = app.getPath('userData');
    this.logDir = path.join(userDataPath, 'logs');
    this.logFilePath = path.join(this.logDir, 'app.log');

    this.ensureLogDirectory();
  }

  private parseLogLevel(level?: string): LogLevel {
    switch (level) {
      case 'DEBUG':
        return LogLevel.DEBUG;
      case 'INFO':
        return LogLevel.INFO;
      case 'WARN':
        return LogLevel.WARN;
      case 'ERROR':
        return LogLevel.ERROR;
      default:
        return LogLevel.DEBUG;
    }
  }

  private async ensureLogDirectory(): Promise<void> {
    try {
      await fs.mkdir(this.logDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create log directory:', error);
    }
  }

  private formatMessage(level: string, message: string, meta?: any): string {
    const timestamp = new Date().toISOString();
    const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] [${level}] ${message}${metaStr}\n`;
  }

  private async writeToFile(formattedMessage: string): Promise<void> {
    try {
      await fs.appendFile(this.logFilePath, formattedMessage);
    } catch (error) {
      console.error('Failed to write to log file:', error);
    }
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.logLevel;
  }

  debug(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      const formattedMessage = this.formatMessage('DEBUG', message, meta);
      console.debug(formattedMessage.trim());
      this.writeToFile(formattedMessage);
    }
  }

  info(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.INFO)) {
      const formattedMessage = this.formatMessage('INFO', message, meta);
      console.info(formattedMessage.trim());
      this.writeToFile(formattedMessage);
    }
  }

  warn(message: string, meta?: any): void {
    if (this.shouldLog(LogLevel.WARN)) {
      const formattedMessage = this.formatMessage('WARN', message, meta);
      console.warn(formattedMessage.trim());
      this.writeToFile(formattedMessage);
    }
  }

  error(message: string, error?: any): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      const formattedMessage = this.formatMessage('ERROR', message, error);
      console.error(formattedMessage.trim());
      this.writeToFile(formattedMessage);
    }
  }

  async getLogs(): Promise<string> {
    try {
      const logs = await fs.readFile(this.logFilePath, 'utf-8');
      return logs;
    } catch (error) {
      return '';
    }
  }

  async clearLogs(): Promise<void> {
    try {
      await fs.writeFile(this.logFilePath, '');
    } catch (error) {
      this.error('Failed to clear logs', error);
    }
  }
}

// Singleton instance
const logger = new Logger();
export default logger;
