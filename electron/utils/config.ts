import path from 'path';
import { app } from 'electron';
import dotenv from 'dotenv';
import fs from 'fs';

// Load .env file
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

export const getConfig = () => {
  const userDataPath = app ? app.getPath('userData') : path.join(process.cwd(), 'app-data');
  
  return {
    apiBaseUrl: process.env.VITE_API_BASE_URL || 'http://localhost:3000',
    logLevel: process.env.VITE_LOG_LEVEL || 'debug',
    dbPath: process.env.SQLITE_DB_PATH || path.join(userDataPath, 'app.db'),
    userDataPath,
    isDev: process.env.NODE_ENV === 'development' || !app?.isPackaged,
  };
};

export const config = getConfig();
