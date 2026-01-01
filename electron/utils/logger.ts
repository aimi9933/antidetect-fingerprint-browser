import pino from 'pino';
import fs from 'fs';
import path from 'path';
import { app } from 'electron';

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  FATAL = 'fatal'
}

export interface LoggerConfig {
  level?: LogLevel;
  logPath?: string;
  prettyPrint?: boolean;
  environment?: 'development' | 'production';
}

/**
 * Logger utility using Pino
 */
export class Logger {
  private logger: pino.Logger;
  private logFilePath: string | null = null;

  constructor(config: LoggerConfig = {}) {
    const {
      level = LogLevel.INFO,
      logPath,
      prettyPrint = false,
      environment = process.env.NODE_ENV === 'production' ? 'production' : 'development'
    } = config;

    // Determine log directory
    let logDir = logPath;
    if (!logDir) {
      const userDataPath = app.getPath('userData');
      logDir = path.join(userDataPath, 'logs');
    }

    // Ensure log directory exists
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    // Log file path
    this.logFilePath = path.join(logDir, 'app.log');

    // Create streams
    const streams: pino.StreamEntry[] = [
      {
        level,
        stream: fs.createWriteStream(this.logFilePath, { flags: 'a' })
      }
    ];

    // Add pretty print to console in development
    if (environment === 'development' || prettyPrint) {
      streams.push({
        level,
        stream: pino.multistream([
          {
            level,
            stream: pino.transport({
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'SYS:standard',
                ignore: 'pid,hostname'
              }
            })
          }
        ])
      });
    }

    // Create logger
    this.logger = pino(
      {
        level,
        base: {
          pid: process.pid
        }
      },
      pino.multistream(streams)
    );

    this.info('Logger initialized', { level, environment, logDir });
  }

  /**
   * Log debug message
   */
  debug(message: string, data?: any): void {
    this.logger.debug({ data }, message);
  }

  /**
   * Log info message
   */
  info(message: string, data?: any): void {
    this.logger.info({ data }, message);
  }

  /**
   * Log warning message
   */
  warn(message: string, data?: any): void {
    this.logger.warn({ data }, message);
  }

  /**
   * Log error message
   */
  error(message: string, error?: Error | any): void {
    this.logger.error({ error }, message);
  }

  /**
   * Log fatal error message
   */
  fatal(message: string, error?: Error | any): void {
    this.logger.fatal({ error }, message);
  }

  /**
   * Create child logger with additional context
   */
  child(bindings: Record<string, any>): Logger {
    const childLogger = Object.create(Logger.prototype);
    childLogger.logger = this.logger.child(bindings);
    childLogger.logFilePath = this.logFilePath;
    return childLogger;
  }

  /**
   * Get the current log level
   */
  getLevel(): string {
    return this.logger.level;
  }

  /**
   * Set the log level
   */
  setLevel(level: LogLevel): void {
    this.logger.level = level;
  }

  /**
   * Get the log file path
   */
  getLogFilePath(): string | null {
    return this.logFilePath;
  }

  /**
   * Flush any pending logs
   */
  async flush(): Promise<void> {
    return new Promise((resolve) => {
      this.logger.flush(resolve);
    });
  }
}

/**
 * Default logger instance
 */
let defaultLogger: Logger | null = null;

/**
 * Get or create default logger instance
 */
export function getLogger(config?: LoggerConfig): Logger {
  if (!defaultLogger) {
    defaultLogger = new Logger(config);
  }
  return defaultLogger;
}

/**
 * Initialize logger with custom config
 */
export function initLogger(config: LoggerConfig): void {
  defaultLogger = new Logger(config);
}
