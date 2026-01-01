import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { config } from './utils/config.js';
import { logger } from './utils/logger.js';
import { getDatabase } from '../database/sqlite.js';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    title: 'Anti-Detect Fingerprint Browser',
    show: false, // Show after ready
  });

  // Load the app
  if (config.isDevelopment()) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    logger.info('Main window shown');
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    logger.info('Main window closed');
  });

  logger.info('Main window created');
}

// App event handlers
app.on('ready', async () => {
  try {
    logger.info('Application ready, initializing...');

    // Initialize database
    const db = await getDatabase(config.getSqliteDbPath());
    logger.info('Database initialized successfully');

    // Create main window
    createWindow();

    setupIpcHandlers();

    logger.info('Application started successfully');
  } catch (error) {
    logger.error('Failed to initialize application:', error);
    app.exit(1);
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  logger.info('Application quitting...');
});

// Error handlers
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

/**
 * Setup IPC handlers
 */
function setupIpcHandlers(): void {
  // Health check
  ipcMain.handle('app:health', async () => {
    return {
      status: 'ok',
      version: app.getVersion(),
      platform: process.platform,
      arch: process.arch,
      nodeVersion: process.version,
    };
  });

  // Get app config
  ipcMain.handle('app:getConfig', async () => {
    return {
      apiBaseUrl: config.getApiBaseUrl(),
      nodeEnv: config.getNodeEnv(),
      isDevelopment: config.isDevelopment(),
    };
  });

  // Profile handlers
  ipcMain.handle('profiles:getAll', async () => {
    try {
      const db = await getDatabase(config.getSqliteDbPath());
      const profiles = db.all('SELECT * FROM profiles ORDER BY createdAt DESC');
      return profiles.map((p: any) => ({
        ...p,
        fingerprint: JSON.parse(p.fingerprint),
        proxy: p.proxy ? JSON.parse(p.proxy) : null,
      }));
    } catch (error) {
      logger.error('Failed to get profiles:', error);
      throw error;
    }
  });

  ipcMain.handle('profiles:getById', async (_event, id: string) => {
    try {
      const db = await getDatabase(config.getSqliteDbPath());
      const profile = db.get('SELECT * FROM profiles WHERE id = ?', [id]);
      if (!profile) return null;
      return {
        ...profile,
        fingerprint: JSON.parse(profile.fingerprint),
        proxy: profile.proxy ? JSON.parse(profile.proxy) : null,
      };
    } catch (error) {
      logger.error('Failed to get profile:', error);
      throw error;
    }
  });

  ipcMain.handle('profiles:create', async (_event, data: any) => {
    try {
      const db = await getDatabase(config.getSqliteDbPath());
      const id = db.generateId();
      const userDataDir = data.userDataDir || path.join(config.getAppDataPath(), 'profiles', id);
      const fingerprint = JSON.stringify(data.fingerprint || {});
      const proxy = data.proxy ? JSON.stringify(data.proxy) : null;

      db.run(
        'INSERT INTO profiles (id, name, fingerprint, proxy, userDataDir, status) VALUES (?, ?, ?, ?, ?, ?)',
        [id, data.name, fingerprint, proxy, userDataDir, 'idle']
      );

      return { success: true, id };
    } catch (error) {
      logger.error('Failed to create profile:', error);
      throw error;
    }
  });

  ipcMain.handle('profiles:update', async (_event, id: string, updates: any) => {
    try {
      const db = await getDatabase(config.getSqliteDbPath());
      const fields: string[] = [];
      const values: any[] = [];

      if (updates.name) {
        fields.push('name = ?');
        values.push(updates.name);
      }
      if (updates.fingerprint) {
        fields.push('fingerprint = ?');
        values.push(JSON.stringify(updates.fingerprint));
      }
      if (updates.proxy) {
        fields.push('proxy = ?');
        values.push(JSON.stringify(updates.proxy));
      }
      if (updates.status) {
        fields.push('status = ?');
        values.push(updates.status);
      }

      if (fields.length === 0) {
        return { success: true };
      }

      values.push(id);
      db.run(`UPDATE profiles SET ${fields.join(', ')} WHERE id = ?`, values);

      return { success: true };
    } catch (error) {
      logger.error('Failed to update profile:', error);
      throw error;
    }
  });

  ipcMain.handle('profiles:delete', async (_event, id: string) => {
    try {
      const db = await getDatabase(config.getSqliteDbPath());
      db.run('DELETE FROM profiles WHERE id = ?', [id]);
      return { success: true };
    } catch (error) {
      logger.error('Failed to delete profile:', error);
      throw error;
    }
  });

  // Proxy handlers
  ipcMain.handle('proxies:getAll', async () => {
    try {
      const db = await getDatabase(config.getSqliteDbPath());
      return db.all('SELECT * FROM proxies ORDER BY createdAt DESC');
    } catch (error) {
      logger.error('Failed to get proxies:', error);
      throw error;
    }
  });

  ipcMain.handle('proxies:create', async (_event, data: any) => {
    try {
      const db = await getDatabase(config.getSqliteDbPath());
      const id = db.generateId();

      db.run(
        'INSERT INTO proxies (id, protocol, host, port, username, password) VALUES (?, ?, ?, ?, ?, ?)',
        [id, data.protocol, data.host, data.port, data.username, data.password]
      );

      return { success: true, id };
    } catch (error) {
      logger.error('Failed to create proxy:', error);
      throw error;
    }
  });

  // Group handlers
  ipcMain.handle('groups:getAll', async () => {
    try {
      const db = await getDatabase(config.getSqliteDbPath());
      return db.all('SELECT * FROM groups ORDER BY name ASC');
    } catch (error) {
      logger.error('Failed to get groups:', error);
      throw error;
    }
  });

  ipcMain.handle('groups:create', async (_event, data: any) => {
    try {
      const db = await getDatabase(config.getSqliteDbPath());
      const id = db.generateId();

      db.run(
        'INSERT INTO groups (id, name, description, color) VALUES (?, ?, ?, ?)',
        [id, data.name, data.description || null, data.color || null]
      );

      return { success: true, id };
    } catch (error) {
      logger.error('Failed to create group:', error);
      throw error;
    }
  });

  logger.info('IPC handlers registered');
}
