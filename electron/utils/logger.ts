import pino from 'pino';

type LogLevel = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace';

class Logger {
  private logger: pino.Logger;

  constructor() {
    const isDevelopment = process.env.NODE_ENV === 'development';
    const logLevel = (process.env.VITE_LOG_LEVEL || 'info') as LogLevel;

    const streams: pino.StreamEntry[] = [
      {
        level: logLevel,
        stream: pino.transport({
          target: 'pino-pretty',
          options: {
            colorize: isDevelopment,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        }),
      },
    ];

    if (!isDevelopment) {
      streams.push({
        level: 'error',
        stream: pino.destination({
          dest: './app-data/logs/error.log',
          minLength: 4096,
          mkdir: true,
        }),
      });

      streams.push({
        level: logLevel,
        stream: pino.destination({
          dest: './app-data/logs/app.log',
          minLength: 4096,
          mkdir: true,
        }),
      });
    }

    this.logger = pino(
      {
        level: logLevel,
        base: {
          pid: process.pid,
        },
      },
      pino.multistream(streams)
    );
  }

  fatal(msg: string, ...args: any[]): void {
    this.logger.fatal({ args }, msg);
  }

  error(msg: string, ...args: any[]): void {
    this.logger.error({ args }, msg);
  }

  warn(msg: string, ...args: any[]): void {
    this.logger.warn({ args }, msg);
  }

  info(msg: string, ...args: any[]): void {
    this.logger.info({ args }, msg);
  }

  debug(msg: string, ...args: any[]): void {
    this.logger.debug({ args }, msg);
  }

  trace(msg: string, ...args: any[]): void {
    this.logger.trace({ args }, msg);
  }

  child(options: pino.ChildLoggerOptions): Logger {
    const childLogger = new Logger();
    childLogger.logger = this.logger.child(options);
    return childLogger;
  }

  setLevel(level: LogLevel): void {
    this.logger.level = level;
  }

  getLevel(): string {
    return this.logger.level;
  }
}

export const logger = new Logger();
