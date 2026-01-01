import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import logger from './utils/logger.js';
import config from './utils/config.js';
import { getDatabase, SQLiteConnection } from '../database/sqlite.js';

let mainWindow: BrowserWindow | null = null;
let isQuitting = false;
let dbInstance: SQLiteConnection | null = null;

async function createWindow(): Promise<void> {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
    show: false,
    title: config.getAppName(),
  });

  // Initialize database
  try {
    dbInstance = await getDatabase();
    logger.info('Database initialized successfully', { path: config.getDatabasePath() });
  } catch (error) {
    logger.error('Failed to initialize database', error);
  }

  // Load the app
  if (config.isDevelopment()) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    if (mainWindow) {
      mainWindow.show();
      logger.info('Main window shown');
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    logger.info('Main window closed');
  });
}

function setupIpcHandlers(): void {
  // App config handlers
  ipcMain.handle('app:get-config', async () => {
    try {
      return {
        success: true,
        data: {
          appName: config.getAppName(),
          appVersion: config.getAppVersion(),
          apiBaseUrl: config.getApiBaseUrl(),
          logLevel: config.getLogLevel(),
          databasePath: config.getDatabasePath(),
        },
      };
    } catch (error) {
      logger.error('Failed to get app config', error);
      return {
        success: false,
        error: 'Failed to get app config',
      };
    }
  });

  ipcMain.handle('app:set-config', async (_event, updates: Record<string, any>) => {
    try {
      for (const [key, value] of Object.entries(updates)) {
        config.set(key, String(value));
      }
      await config.save();
      logger.info('App config updated', { updates });
      return { success: true };
    } catch (error) {
      logger.error('Failed to set app config', error);
      return {
        success: false,
        error: 'Failed to set app config',
      };
    }
  });

  ipcMain.handle('app:get-logs', async () => {
    try {
      const logs = await logger.getLogs();
      return { success: true, data: logs };
    } catch (error) {
      logger.error('Failed to get logs', error);
      return {
        success: false,
        error: 'Failed to get logs',
      };
    }
  });

  // Profile handlers
  ipcMain.handle('profile:get-all', async () => {
    try {
      const db = await getDatabase();
      const profiles = await db.all(`
        SELECT id, name, fingerprint, proxy, user_data_dir as userDataDir,
               status, created_at as createdAt, updated_at as updatedAt
        FROM profiles
        ORDER BY created_at DESC
      `);

      // Parse JSON fields
      const parsedProfiles = profiles.map((profile: any) => ({
        ...profile,
        fingerprint: JSON.parse(profile.fingerprint),
        proxy: JSON.parse(profile.proxy),
        createdAt: new Date(profile.createdAt),
        updatedAt: new Date(profile.updatedAt),
      }));

      return { success: true, data: parsedProfiles };
    } catch (error) {
      logger.error('Failed to get profiles', error);
      return {
        success: false,
        error: 'Failed to get profiles',
      };
    }
  });

  ipcMain.handle('profile:get-by-id', async (_event, id: string) => {
    try {
      const db = await getDatabase();
      const profile = await db.get(`
        SELECT id, name, fingerprint, proxy, user_data_dir as userDataDir,
               status, created_at as createdAt, updated_at as updatedAt
        FROM profiles
        WHERE id = ?
      `, [id]);

      if (!profile) {
        return { success: false, error: 'Profile not found' };
      }

      const parsedProfile = {
        ...profile,
        fingerprint: JSON.parse(profile.fingerprint),
        proxy: JSON.parse(profile.proxy),
        createdAt: new Date(profile.createdAt),
        updatedAt: new Date(profile.updatedAt),
      };

      return { success: true, data: parsedProfile };
    } catch (error) {
      logger.error('Failed to get profile', error);
      return {
        success: false,
        error: 'Failed to get profile',
      };
    }
  });

  ipcMain.handle('profile:create', async (_event, data: any) => {
    try {
      const db = await getDatabase();
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      const userDataDir = path.join(config.getAppDataPath(), 'profiles', id);

      await db.run(
        `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.name,
          JSON.stringify(data.fingerprint || {}),
          JSON.stringify(data.proxy || { protocol: 'none', host: '', port: 0 }),
          userDataDir,
          'idle',
          now,
          now,
        ]
      );

      logger.info('Profile created', { id, name: data.name });

      const profile = await db.get(
        `SELECT id, name, fingerprint, proxy, user_data_dir as userDataDir,
                status, created_at as createdAt, updated_at as updatedAt
         FROM profiles WHERE id = ?`,
        [id]
      );

      return { success: true, data: profile };
    } catch (error) {
      logger.error('Failed to create profile', error);
      return {
        success: false,
        error: 'Failed to create profile',
      };
    }
  });

  ipcMain.handle('profile:update', async (_event, id: string, updates: any) => {
    try {
      const db = await getDatabase();
      const now = new Date().toISOString();

      const fields: string[] = ['updated_at = ?'];
      const values: any[] = [now];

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

      values.push(id);

      await db.run(
        `UPDATE profiles SET ${fields.join(', ')} WHERE id = ?`,
        values
      );

      logger.info('Profile updated', { id, updates });

      const profile = await db.get(
        `SELECT id, name, fingerprint, proxy, user_data_dir as userDataDir,
                status, created_at as createdAt, updated_at as updatedAt
         FROM profiles WHERE id = ?`,
        [id]
      );

      return { success: true, data: profile };
    } catch (error) {
      logger.error('Failed to update profile', error);
      return {
        success: false,
        error: 'Failed to update profile',
      };
    }
  });

  ipcMain.handle('profile:delete', async (_event, id: string) => {
    try {
      const db = await getDatabase();
      await db.run('DELETE FROM profiles WHERE id = ?', [id]);
      logger.info('Profile deleted', { id });
      return { success: true };
    } catch (error) {
      logger.error('Failed to delete profile', error);
      return {
        success: false,
        error: 'Failed to delete profile',
      };
    }
  });

  // Proxy handlers
  ipcMain.handle('proxy:get-all', async () => {
    try {
      const db = await getDatabase();
      const proxies = await db.all(`
        SELECT id, protocol, host, port, username, password,
               verify_at as verifyAt, is_alive as isAlive,
               failure_count as failureCount, last_tested_at as lastTestedAt,
               created_at as createdAt, updated_at as updatedAt
        FROM proxies
        ORDER BY created_at DESC
      `);

      const parsedProxies = proxies.map((proxy: any) => ({
        ...proxy,
        isAlive: !!proxy.isAlive,
        verifyAt: proxy.verifyAt ? new Date(proxy.verifyAt) : undefined,
        lastTestedAt: proxy.lastTestedAt ? new Date(proxy.lastTestedAt) : undefined,
        createdAt: new Date(proxy.createdAt),
        updatedAt: new Date(proxy.updatedAt),
      }));

      return { success: true, data: parsedProxies };
    } catch (error) {
      logger.error('Failed to get proxies', error);
      return {
        success: false,
        error: 'Failed to get proxies',
      };
    }
  });

  // Group handlers
  ipcMain.handle('group:get-all', async () => {
    try {
      const db = await getDatabase();
      const groups = await db.all(`
        SELECT id, name, description, color, profile_count as profileCount,
               created_at as createdAt, updated_at as updatedAt
        FROM groups
        ORDER BY created_at DESC
      `);

      const parsedGroups = groups.map((group: any) => ({
        ...group,
        createdAt: new Date(group.createdAt),
        updatedAt: new Date(group.updatedAt),
      }));

      return { success: true, data: parsedGroups };
    } catch (error) {
      logger.error('Failed to get groups', error);
      return {
        success: false,
        error: 'Failed to get groups',
      };
    }
  });

  ipcMain.handle('group:create', async (_event, data: any) => {
    try {
      const db = await getDatabase();
      const id = crypto.randomUUID();
      const now = new Date().toISOString();

      await db.run(
        `INSERT INTO groups (id, name, description, color, profile_count, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, data.name, data.description || null, data.color || null, 0, now, now]
      );

      logger.info('Group created', { id, name: data.name });

      const group = await db.get(
        `SELECT id, name, description, color, profile_count as profileCount,
                created_at as createdAt, updated_at as updatedAt
         FROM groups WHERE id = ?`,
        [id]
      );

      return { success: true, data: group };
    } catch (error) {
      logger.error('Failed to create group', error);
      return {
        success: false,
        error: 'Failed to create group',
      };
    }
  });

  logger.info('IPC handlers setup complete');
}

app.whenReady().then(async () => {
  logger.info('Application starting', {
    version: config.getAppVersion(),
    env: config.get('NODE_ENV'),
  });

  setupIpcHandlers();
  await createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('before-quit', () => {
  isQuitting = true;
  logger.info('Application quitting');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' || isQuitting) {
    app.quit();
  }
});

app.on('quit', async () => {
  if (dbInstance) {
    await dbInstance.close();
    logger.info('Application quit complete');
  }
});

// Global error handler
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', error);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection', { reason, promise });
});
