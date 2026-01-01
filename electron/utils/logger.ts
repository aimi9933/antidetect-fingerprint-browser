import log from 'electron-log';
import path from 'path';
import { app } from 'electron';

// Configure electron-log
log.transports.file.level = (process.env.VITE_LOG_LEVEL as any) || 'info';
log.transports.console.level = (process.env.VITE_LOG_LEVEL as any) || 'info';

// Set log file path
try {
  if (app.isReady()) {
    log.transports.file.resolvePathFn = () => path.join(app.getPath('userData'), 'logs', 'main.log');
  } else {
    app.on('ready', () => {
      log.transports.file.resolvePathFn = () => path.join(app.getPath('userData'), 'logs', 'main.log');
    });
  }
} catch (e) {
  // Fallback for non-electron environments or during early init
  log.transports.file.resolvePathFn = () => path.join(process.cwd(), 'logs', 'main.log');
}

export default {
  info: (message: string, ...args: any[]) => log.info(message, ...args),
  error: (message: string, ...args: any[]) => log.error(message, ...args),
  warn: (message: string, ...args: any[]) => log.warn(message, ...args),
  debug: (message: string, ...args: any[]) => log.debug(message, ...args),
  verbose: (message: string, ...args: any[]) => log.verbose(message, ...args),
};
