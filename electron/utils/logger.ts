import log from 'electron-log';
import path from 'path';
import { app } from 'electron';

// Configure electron-log
log.transports.file.level = process.env.VITE_LOG_LEVEL as any || 'debug';
log.transports.console.level = process.env.VITE_LOG_LEVEL as any || 'debug';

if (app) {
  const logPath = path.join(app.getPath('userData'), 'logs', 'app.log');
  log.transports.file.resolvePathFn = () => logPath;
}

export default log;
