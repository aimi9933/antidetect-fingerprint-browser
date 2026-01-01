import dotenv from 'dotenv';
import path from 'path';
import { app } from 'electron';
import fs from 'fs';

// Load environment variables from .env file
dotenv.config();

export const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

export function getAppDataPath() {
  const customPath = process.env.SQLITE_DB_PATH 
    ? path.dirname(process.env.SQLITE_DB_PATH) 
    : path.join(app.getPath('userData'), 'app-data');
  
  if (!fs.existsSync(customPath)) {
    fs.mkdirSync(customPath, { recursive: true });
  }
  return customPath;
}

export function getDbPath() {
  return process.env.SQLITE_DB_PATH || path.join(getAppDataPath(), 'app.db');
}

export function getConfig() {
  return {
    isDev,
    apiBaseUrl: process.env.VITE_API_BASE_URL || 'http://localhost:3000',
    logLevel: process.env.VITE_LOG_LEVEL || 'info',
    dbPath: getDbPath(),
  };
}
