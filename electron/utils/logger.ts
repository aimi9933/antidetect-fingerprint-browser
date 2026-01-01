/**
 * Logger Utility
 * Winston-based logging with file rotation and environment-aware output
 */

import winston from 'winston'
import path from 'path'
import fs from 'fs'
import { config } from './config'

// Custom format for development
const devFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : ''
    return `${timestamp} [${level}]: ${message} ${metaStr}`
  })
)

// Custom format for production
const prodFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.json()
)

// Log level mapping
const logLevelMap: Record<string, string> = {
  debug: 'debug',
  info: 'info',
  warn: 'warn',
  error: 'error'
}

class Logger {
  private static instance: Logger
  private logger: winston.Logger | null = null
  private logDir: string
  private maxFiles = 14 // Keep 14 days of logs
  private maxSize = '20m' // 20MB per file

  private constructor() {
    this.logDir = config.getLogsDir()
    this.initializeLogger()
  }

  /**
   * Get singleton instance
   */
  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger()
    }
    return Logger.instance
  }

  /**
   * Initialize the logger
   */
  private initializeLogger(): void {
    const level = config.getLogLevel()
    const isDev = config.isDevelopment()

    // Ensure log directory exists
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true })
    }

    // Create transports
    const transports: winston.transport[] = [
      // Console transport
      new winston.transports.Console({
        level: isDev ? 'debug' : 'info',
        format: isDev ? devFormat : prodFormat
      })
    ]

    // File transports (only in production or when explicitly enabled)
    if (!isDev || process.env.ENABLE_FILE_LOGGING === 'true') {
      // Error log file
      transports.push(
        new winston.transports.File({
          filename: path.join(this.logDir, 'error.log'),
          level: 'error',
          maxsize: parseInt(this.maxSize) * 1024 * 1024,
          maxFiles: this.maxFiles,
          tailable: true
        })
      )

      // Combined log file
      transports.push(
        new winston.transports.File({
          filename: path.join(this.logDir, 'combined.log'),
          maxsize: parseInt(this.maxSize) * 1024 * 1024,
          maxFiles: this.maxFiles,
          tailable: true
        })
      )

      // App-specific log files
      transports.push(
        new winston.transports.File({
          filename: path.join(this.logDir, 'app.log'),
          level: level,
          maxsize: parseInt(this.maxSize) * 1024 * 1024,
          maxFiles: this.maxFiles,
          tailable: true
        })
      )
    }

    // Create logger instance
    this.logger = winston.createLogger({
      level: logLevelMap[level] || 'info',
      format: prodFormat,
      defaultMeta: { service: 'antidetect-browser' },
      transports,
      exitOnError: false
    })

    // Add exception and rejection handlers
    this.setupErrorHandlers()
  }

  /**
   * Setup global error handlers
   */
  private setupErrorHandlers(): void {
    process.on('uncaughtException', (error) => {
      this.error('Uncaught Exception:', error)
    })

    process.on('unhandledRejection', (reason) => {
      this.error('Unhandled Rejection:', reason)
    })
  }

  /**
   * Get the underlying Winston logger
   */
  getWinstonLogger(): winston.Logger {
    if (!this.logger) {
      throw new Error('Logger not initialized')
    }
    return this.logger
  }

  /**
   * Log debug message
   */
  debug(message: string, meta?: Record<string, unknown>): void {
    this.logger?.debug(message, meta)
  }

  /**
   * Log info message
   */
  info(message: string, meta?: Record<string, unknown>): void {
    this.logger?.info(message, meta)
  }

  /**
   * Log warning message
   */
  warn(message: string, meta?: Record<string, unknown>): void {
    this.logger?.warn(message, meta)
  }

  /**
   * Log error message
   */
  error(message: string, meta?: Record<string, unknown>): void {
    this.logger?.error(message, meta)
  }

  /**
   * Log HTTP request
   */
  http(message: string, meta?: Record<string, unknown>): void {
    this.logger?.http(message, meta)
  }

  /**
   * Create a child logger with additional context
   */
  child(context: Record<string, unknown>): winston.Logger {
    return this.logger?.child(context) as winston.Logger
  }

  /**
   * Get recent log entries
   */
  async getRecentLogEntries(
    limit = 100,
    level?: string
  ): Promise<{ level: string; message: string; timestamp: string }[]> {
    const logFile = path.join(this.logDir, level ? `${level}.log` : 'combined.log')
    
    if (!fs.existsSync(logFile)) {
      return []
    }

    // Read last N lines from log file
    const content = fs.readFileSync(logFile, 'utf-8')
    const lines = content.trim().split('\n').slice(-limit)
    
    return lines.map(line => {
      try {
        return JSON.parse(line)
      } catch {
        return { level: 'unknown', message: line, timestamp: new Date().toISOString() }
      }
    })
  }

  /**
   * Clear logs (archive before clearing)
   */
  clearLogs(): void {
    const files = ['combined.log', 'error.log', 'app.log']
    
    for (const file of files) {
      const filePath = path.join(this.logDir, file)
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
      }
    }
  }

  /**
   * Get log directory path
   */
  getLogDir(): string {
    return this.logDir
  }

  /**
   * Flush logs (for testing purposes)
   */
  flush(): Promise<void> {
    return new Promise((resolve) => {
      this.logger?.on('finish', resolve)
      this.logger?.end()
    })
  }
}

// Export singleton instance
export const logger = Logger.getInstance()

// Export class for testing
export { Logger }

export type { winston }
