import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { getDatabase, closeDatabase } from '../database/sqlite.js';
import { logger } from './utils/logger.js';
import { config } from './utils/config.js';
import { IPCChannel, IPCResponse } from '../src/types/ipc.js';

const __dirname = join(fileURLToPath(import.meta.url), '..');

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
    title: 'AntiDetect Fingerprint Browser',
    show: false,
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

async function initializeApp(): Promise<void> {
  try {
    logger.info('Starting application...');

    await config.load();
    logger.info('Configuration loaded');

    await getDatabase();
    logger.info('Database initialized');

    setupIPCHandlers();

    createWindow();
  } catch (error) {
    logger.error('Failed to initialize application', error);
    throw error;
  }
}

function setupIPCHandlers(): void {
  ipcMain.on(IPCChannel.PROFILE_GET_ALL, async (event, requestId) => {
    try {
      const db = await getDatabase();
      const profiles = await db.all('SELECT * FROM profiles ORDER BY createdAt DESC');
      sendResponse(requestId, true, profiles);
    } catch (error: any) {
      logger.error('Failed to get profiles', error);
      sendResponse(requestId, false, null, error.message);
    }
  });

  ipcMain.on(IPCChannel.PROFILE_GET_BY_ID, async (event, requestId, id) => {
    try {
      const db = await getDatabase();
      const profile = await db.get('SELECT * FROM profiles WHERE id = ?', [id]);
      if (!profile) {
        throw new Error('Profile not found');
      }
      sendResponse(requestId, true, profile);
    } catch (error: any) {
      logger.error('Failed to get profile', error);
      sendResponse(requestId, false, null, error.message);
    }
  });

  ipcMain.on(IPCChannel.PROFILE_CREATE, async (event, requestId, data) => {
    try {
      const db = await getDatabase();
      const id = db.generateUUID();
      const now = new Date().toISOString();

      await db.run(
        'INSERT INTO profiles (id, name, fingerprint, proxy, userDataDir, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
          id,
          data.name,
          JSON.stringify(data.fingerprint || {}),
          JSON.stringify(data.proxy || {}),
          '',
          'idle',
          now,
          now,
        ]
      );

      const profile = await db.get('SELECT * FROM profiles WHERE id = ?', [id]);
      sendResponse(requestId, true, profile);
    } catch (error: any) {
      logger.error('Failed to create profile', error);
      sendResponse(requestId, false, null, error.message);
    }
  });

  ipcMain.on(IPCChannel.PROFILE_UPDATE, async (event, requestId, id, data) => {
    try {
      const db = await getDatabase();
      const now = new Date().toISOString();

      const updates: string[] = [];
      const params: any[] = [];

      if (data.name !== undefined) {
        updates.push('name = ?');
        params.push(data.name);
      }
      if (data.fingerprint !== undefined) {
        updates.push('fingerprint = ?');
        params.push(JSON.stringify(data.fingerprint));
      }
      if (data.proxy !== undefined) {
        updates.push('proxy = ?');
        params.push(JSON.stringify(data.proxy));
      }
      if (data.status !== undefined) {
        updates.push('status = ?');
        params.push(data.status);
      }

      updates.push('updatedAt = ?');
      params.push(now);
      params.push(id);

      await db.run(`UPDATE profiles SET ${updates.join(', ')} WHERE id = ?`, params);
      const profile = await db.get('SELECT * FROM profiles WHERE id = ?', [id]);
      sendResponse(requestId, true, profile);
    } catch (error: any) {
      logger.error('Failed to update profile', error);
      sendResponse(requestId, false, null, error.message);
    }
  });

  ipcMain.on(IPCChannel.PROFILE_DELETE, async (event, requestId, id) => {
    try {
      const db = await getDatabase();
      await db.run('DELETE FROM profiles WHERE id = ?', [id]);
      sendResponse(requestId, true, { id });
    } catch (error: any) {
      logger.error('Failed to delete profile', error);
      sendResponse(requestId, false, null, error.message);
    }
  });

  ipcMain.on(IPCChannel.PROXY_GET_ALL, async (event, requestId) => {
    try {
      const db = await getDatabase();
      const proxies = await db.all('SELECT * FROM proxies ORDER BY createdAt DESC');
      sendResponse(requestId, true, proxies);
    } catch (error: any) {
      logger.error('Failed to get proxies', error);
      sendResponse(requestId, false, null, error.message);
    }
  });

  ipcMain.on(IPCChannel.PROXY_CREATE, async (event, requestId, data) => {
    try {
      const db = await getDatabase();
      const id = db.generateUUID();
      const now = new Date().toISOString();

      await db.run(
        'INSERT INTO proxies (id, protocol, host, port, username, password, verifyAt, isAlive, failureCount, lastTestedAt, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          id,
          data.protocol,
          data.host,
          data.port,
          data.username || null,
          data.password || null,
          null,
          0,
          0,
          null,
          now,
          now,
        ]
      );

      const proxy = await db.get('SELECT * FROM proxies WHERE id = ?', [id]);
      sendResponse(requestId, true, proxy);
    } catch (error: any) {
      logger.error('Failed to create proxy', error);
      sendResponse(requestId, false, null, error.message);
    }
  });

  ipcMain.on(IPCChannel.PROXY_DELETE, async (event, requestId, id) => {
    try {
      const db = await getDatabase();
      await db.run('DELETE FROM proxies WHERE id = ?', [id]);
      sendResponse(requestId, true, { id });
    } catch (error: any) {
      logger.error('Failed to delete proxy', error);
      sendResponse(requestId, false, null, error.message);
    }
  });

  ipcMain.on(IPCChannel.GROUP_GET_ALL, async (event, requestId) => {
    try {
      const db = await getDatabase();
      const groups = await db.all('SELECT * FROM groups ORDER BY createdAt DESC');
      sendResponse(requestId, true, groups);
    } catch (error: any) {
      logger.error('Failed to get groups', error);
      sendResponse(requestId, false, null, error.message);
    }
  });

  ipcMain.on(IPCChannel.GROUP_CREATE, async (event, requestId, data) => {
    try {
      const db = await getDatabase();
      const id = db.generateUUID();
      const now = new Date().toISOString();

      await db.run(
        'INSERT INTO groups (id, name, description, color, profileCount, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, data.name, data.description || null, data.color || null, 0, now, now]
      );

      const group = await db.get('SELECT * FROM groups WHERE id = ?', [id]);
      sendResponse(requestId, true, group);
    } catch (error: any) {
      logger.error('Failed to create group', error);
      sendResponse(requestId, false, null, error.message);
    }
  });

  ipcMain.on(IPCChannel.GROUP_DELETE, async (event, requestId, id) => {
    try {
      const db = await getDatabase();
      await db.run('DELETE FROM groups WHERE id = ?', [id]);
      sendResponse(requestId, true, { id });
    } catch (error: any) {
      logger.error('Failed to delete group', error);
      sendResponse(requestId, false, null, error.message);
    }
  });
}

function sendResponse(requestId: string, success: boolean, data?: any, error?: string): void {
  const response: IPCResponse = {
    id: requestId,
    success,
    data,
    error,
  };
  mainWindow?.webContents.send(IPCChannel.RESPONSE, response);
}

app.whenReady().then(initializeApp);

app.on('window-all-closed', async () => {
  if (process.platform !== 'darwin') {
    await closeDatabase();
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', async () => {
  await closeDatabase();
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', error);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection at', promise, 'reason:', reason);
});
