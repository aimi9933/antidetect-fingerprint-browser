import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { getConfigManager } from './utils/config.js';
import { getLogger, LogLevel } from './utils/logger.js';
import { createDatabase } from '../database/sqlite.js';

let mainWindow: BrowserWindow | null = null;
let db: Awaited<ReturnType<typeof createDatabase>> | null = null;

// Initialize logger and config
const logger = getLogger({
  level: (process.env.VITE_LOG_LEVEL as LogLevel) || LogLevel.INFO,
  environment: process.env.NODE_ENV === 'production' ? 'production' : 'development'
});

const config = getConfigManager();

/**
 * Create main application window
 */
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    },
    backgroundColor: '#1a1a1a',
    show: false // Show window after it's ready
  });

  // Load the app
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    logger.info('Main window shown');
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
    logger.info('Main window closed');
  });

  logger.info('Main window created', { width: 1400, height: 900 });
}

/**
 * Initialize database
 */
async function initDatabase(): Promise<void> {
  try {
    config.ensureDirectories();
    const dbPath = config.getDatabasePath();
    
    logger.info('Initializing database', { dbPath });
    
    db = await createDatabase({
      dbPath,
      migrate: true,
      verbose: config.isDevelopment()
    });

    logger.info('Database initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize database', error);
    throw error;
  }
}

/**
 * Setup IPC handlers
 */
function setupIpcHandlers(): void {
  // App info
  ipcMain.handle('app:getVersion', () => {
    return config.getAppVersion();
  });

  ipcMain.handle('app:quit', () => {
    app.quit();
  });

  ipcMain.handle('app:minimize', () => {
    if (mainWindow) {
      mainWindow.minimize();
    }
  });

  // Profile handlers (to be implemented)
  ipcMain.handle('profile:getAll', async () => {
    // TODO: Implement profile fetching
    return [];
  });

  ipcMain.handle('profile:getById', async (event, id) => {
    // TODO: Implement profile fetching by ID
    return null;
  });

  ipcMain.handle('profile:create', async (event, data) => {
    // TODO: Implement profile creation
    return null;
  });

  ipcMain.handle('profile:update', async (event, id, updates) => {
    // TODO: Implement profile update
    return null;
  });

  ipcMain.handle('profile:delete', async (event, id) => {
    // TODO: Implement profile deletion
    return false;
  });

  // Proxy handlers (to be implemented)
  ipcMain.handle('proxy:getAll', async () => {
    // TODO: Implement proxy fetching
    return [];
  });

  ipcMain.handle('proxy:create', async (event, data) => {
    // TODO: Implement proxy creation
    return null;
  });

  // Group handlers (to be implemented)
  ipcMain.handle('group:getAll', async () => {
    // TODO: Implement group fetching
    return [];
  });

  ipcMain.handle('group:create', async (event, data) => {
    // TODO: Implement group creation
    return null;
  });

  // Settings handlers (to be implemented)
  ipcMain.handle('settings:getAll', async () => {
    // TODO: Implement settings fetching
    return {};
  });

  ipcMain.handle('settings:set', async (event, key, value) => {
    // TODO: Implement setting value
    return null;
  });

  logger.info('IPC handlers registered');
}

/**
 * App event handlers
 */
app.whenReady().then(async () => {
  logger.info('Application ready', {
    name: config.getAppName(),
    version: config.getAppVersion(),
    env: config.isDevelopment() ? 'development' : 'production'
  });

  try {
    await initDatabase();
    setupIpcHandlers();
    createWindow();
  } catch (error) {
    logger.fatal('Failed to initialize application', error);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  logger.info('All windows closed');
  
  // Close database connection
  if (db) {
    db.close()
      .then(() => logger.info('Database connection closed'))
      .catch((error) => logger.error('Error closing database connection', error));
  }

  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  logger.info('Application activated');
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  logger.info('Application quitting');
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.fatal('Uncaught exception', error);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.fatal('Unhandled rejection', { reason, promise });
});
