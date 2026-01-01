/**
 * Electron Main Process
 * Application entry point - handles window creation, IPC, and lifecycle
 */

import {
  app,
  BrowserWindow,
  ipcMain,
  shell,
  nativeTheme,
  IpcMainEvent,
  IpcMainInvokeEvent
} from 'electron'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

// Import utilities and types
import { config } from './utils/config'
import { logger } from './utils/logger'
import { initializeDatabase, getDatabase } from '../database/sqlite'
import {
  IpcChannels,
  ProfileCreatePayload,
  ProfileUpdatePayload,
  ProfileListPayload,
  ProfileStartPayload,
  ProxyCreatePayload,
  ProxyUpdatePayload,
  GroupCreatePayload,
  GroupUpdatePayload,
  BrowserStartPayload,
  SettingsGetPayload,
  SettingsSetPayload
} from '../src/types/ipc'
import { Profile, Proxy, Group, ProfileStatus, BrowserInstanceInfo } from '../src/types'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Global window reference
let mainWindow: BrowserWindow | null = null

/**
 * Application singleton reference
 */
let appInstance: Electron.App | null = null

/**
 * Create the main application window
 */
function createWindow(): BrowserWindow {
  // Get screen dimensions
  const { screen } = require('electron')
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width, height } = primaryDisplay.workAreaSize

  // Create the browser window
  mainWindow = new BrowserWindow({
    width: Math.min(1400, width),
    height: Math.min(900, height),
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      spellcheck: false
    },
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#1e293b',
      symbolColor: '#ffffff',
      height: 40
    },
    backgroundColor: '#0f172a',
    show: false, // Don't show until ready
    trafficLightPosition: { x: 16, y: 12 }
  })

  // Load the application
  const isDev = config.isDevelopment()
  
  if (isDev) {
    // Load development URL
    mainWindow.loadURL('http://localhost:5173')
    
    // Open DevTools in development
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    // Load production build
    const indexPath = path.join(__dirname, '..', 'dist', 'index.html')
    mainWindow.loadFile(indexPath)
  }

  // Handle window ready
  mainWindow.once('ready-to-show', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    }
  })

  // Handle page title update
  mainWindow.on('page-title-updated', (event) => {
    event.preventDefault()
  })

  // Handle redirect events (open external links in default browser)
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  // Handle new window requests
  mainWindow.webContents.on('will-navigate', (event: Electron.Event, navigationUrl: string) => {
    const parsedUrl = new URL(navigationUrl)
    
    // Allow navigation only to our app URL
    if (isDev) {
      if (!navigationUrl.startsWith('http://localhost:5173')) {
        event.preventDefault()
        shell.openExternal(navigationUrl)
      }
    } else {
      if (!navigationUrl.startsWith('file://')) {
        event.preventDefault()
        shell.openExternal(navigationUrl)
      }
    }
  })

  // Log window creation
  logger.info('Main window created', {
    width: mainWindow.getSize()[0],
    height: mainWindow.getSize()[1]
  })

  return mainWindow
}

/**
 * Setup IPC handlers for profile operations
 */
function setupProfileHandlers(): void {
  const db = getDatabase()

  // Create profile
  ipcMain.handle(IpcChannels.PROFILE_CREATE, async (event, payload: ProfileCreatePayload) => {
    try {
      const { v4: uuidv4 } = await import('uuid')
      const id = uuidv4()
      const timestamp = new Date().toISOString()
      const fingerprint = JSON.stringify(payload.fingerprint || {})
      const proxy = JSON.stringify(payload.proxy || {})
      const userDataDir = config.getUserDataDir(id)

      const result = db.run(
        `INSERT INTO profiles (id, name, fingerprint, proxy, user_data_dir, group_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, payload.name, fingerprint, proxy, userDataDir, payload.groupId || null, timestamp, timestamp]
      )

      logger.info('Profile created', { id, name: payload.name })

      return { success: true, data: { id, ...payload, status: 'idle', userDataDir } }
    } catch (error) {
      logger.error('Failed to create profile', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Get profile by ID
  ipcMain.handle(IpcChannels.PROFILE_GET, async (event, payload: { id: string }) => {
    try {
      const result = db.get<Profile>(
        `SELECT * FROM profiles WHERE id = ?`,
        [payload.id]
      )

      if (result.data) {
        return { success: true, data: result.data }
      }
      return { success: false, error: 'Profile not found' }
    } catch (error) {
      logger.error('Failed to get profile', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // List profiles
  ipcMain.handle(IpcChannels.PROFILE_LIST, async (event, payload: ProfileListPayload) => {
    try {
      const page = payload?.page || 1
      const pageSize = payload?.pageSize || 20
      const offset = (page - 1) * pageSize

      let whereClause = 'WHERE 1=1'
      const params: unknown[] = []

      if (payload?.status) {
        whereClause += ' AND status = ?'
        params.push(payload.status)
      }

      if (payload?.groupId) {
        whereClause += ' AND group_id = ?'
        params.push(payload.groupId)
      }

      // Get total count
      const countResult = db.get<{ count: number }>(
        `SELECT COUNT(*) as count FROM profiles ${whereClause}`,
        params
      )
      const total = countResult.data?.count || 0

      // Get profiles
      const result = db.query<Profile>(
        `SELECT * FROM profiles ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      )

      logger.info('Profiles listed', { page, pageSize, total })

      return { success: true, data: { profiles: result.data || [], total } }
    } catch (error) {
      logger.error('Failed to list profiles', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Update profile
  ipcMain.handle(IpcChannels.PROFILE_UPDATE, async (event, payload: ProfileUpdatePayload) => {
    try {
      const updates: string[] = []
      const params: unknown[] = []

      if (payload.name !== undefined) {
        updates.push('name = ?')
        params.push(payload.name)
      }
      if (payload.fingerprint !== undefined) {
        updates.push('fingerprint = ?')
        params.push(JSON.stringify(payload.fingerprint))
      }
      if (payload.proxy !== undefined) {
        updates.push('proxy = ?')
        params.push(JSON.stringify(payload.proxy))
      }
      if (payload.status !== undefined) {
        updates.push('status = ?')
        params.push(payload.status)
      }

      if (updates.length === 0) {
        return { success: false, error: 'No updates provided' }
      }

      updates.push('updated_at = ?')
      params.push(new Date().toISOString())
      params.push(payload.id)

      db.run(
        `UPDATE profiles SET ${updates.join(', ')} WHERE id = ?`,
        params
      )

      logger.info('Profile updated', { id: payload.id })

      return { success: true }
    } catch (error) {
      logger.error('Failed to update profile', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Delete profile
  ipcMain.handle(IpcChannels.PROFILE_DELETE, async (event, payload: { id: string }) => {
    try {
      // Delete associated browser instances first
      db.run('DELETE FROM browser_instances WHERE profile_id = ?', [payload.id])

      // Delete profile
      db.run('DELETE FROM profiles WHERE id = ?', [payload.id])

      logger.info('Profile deleted', { id: payload.id })

      return { success: true }
    } catch (error) {
      logger.error('Failed to delete profile', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Start profile (browser)
  ipcMain.handle(IpcChannels.PROFILE_START, async (event, payload: ProfileStartPayload) => {
    try {
      // TODO: Implement actual browser launch
      logger.info('Profile start requested', { id: payload.id })

      // Update profile status
      db.run(
        `UPDATE profiles SET status = 'running', updated_at = ? WHERE id = ?`,
        [new Date().toISOString(), payload.id]
      )

      // Create browser instance
      const { v4: uuidv4 } = await import('uuid')
      const instanceId = uuidv4()
      const timestamp = new Date().toISOString()

      db.run(
        `INSERT INTO browser_instances (id, profile_id, status, started_at, created_at)
         VALUES (?, ?, 'running', ?, ?)`,
        [instanceId, payload.id, timestamp, timestamp]
      )

      return {
        success: true,
        data: {
          profileId: payload.id,
          port: 0, // Will be assigned by browser
          pid: 0, // Will be assigned by browser process
          status: 'running' as const
        }
      }
    } catch (error) {
      logger.error('Failed to start profile', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Stop profile (browser)
  ipcMain.handle(IpcChannels.PROFILE_STOP, async (event, payload: { profileId: string }) => {
    try {
      // TODO: Implement actual browser stop
      logger.info('Profile stop requested', { id: payload.profileId })

      // Update profile status
      db.run(
        `UPDATE profiles SET status = 'idle', updated_at = ? WHERE id = ?`,
        [new Date().toISOString(), payload.profileId]
      )

      // Update browser instance
      db.run(
        `UPDATE browser_instances SET status = 'closed', closed_at = ? WHERE profile_id = ? AND status = 'running'`,
        [new Date().toISOString(), payload.profileId]
      )

      return { success: true }
    } catch (error) {
      logger.error('Failed to stop profile', { error })
      return { success: false, error: (error as Error).message }
    }
  })
}

/**
 * Setup IPC handlers for proxy operations
 */
function setupProxyHandlers(): void {
  const db = getDatabase()

  // Create proxy
  ipcMain.handle(IpcChannels.PROXY_CREATE, async (event, payload: ProxyCreatePayload) => {
    try {
      const { v4: uuidv4 } = await import('uuid')
      const id = uuidv4()
      const timestamp = new Date().toISOString()

      const result = db.run(
        `INSERT INTO proxies (id, protocol, host, port, username, password, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, payload.protocol, payload.host, payload.port, payload.username || null, payload.password || null, timestamp, timestamp]
      )

      logger.info('Proxy created', { id, protocol: payload.protocol, host: payload.host })

      return { success: true, data: { id, ...payload, isAlive: true } }
    } catch (error) {
      logger.error('Failed to create proxy', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Get proxy by ID
  ipcMain.handle(IpcChannels.PROXY_GET, async (event, payload: { id: string }) => {
    try {
      const result = db.get<Proxy>(
        `SELECT * FROM proxies WHERE id = ?`,
        [payload.id]
      )

      if (result.data) {
        return { success: true, data: result.data }
      }
      return { success: false, error: 'Proxy not found' }
    } catch (error) {
      logger.error('Failed to get proxy', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // List proxies
  ipcMain.handle(IpcChannels.PROXY_LIST, async () => {
    try {
      const result = db.query<Proxy>(
        `SELECT * FROM proxies ORDER BY created_at DESC`
      )

      return { success: true, data: { proxies: result.data || [], total: (result.data || []).length } }
    } catch (error) {
      logger.error('Failed to list proxies', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Update proxy
  ipcMain.handle(IpcChannels.PROXY_UPDATE, async (event, payload: ProxyUpdatePayload) => {
    try {
      const updates: string[] = []
      const params: unknown[] = []

      if (payload.protocol !== undefined) {
        updates.push('protocol = ?')
        params.push(payload.protocol)
      }
      if (payload.host !== undefined) {
        updates.push('host = ?')
        params.push(payload.host)
      }
      if (payload.port !== undefined) {
        updates.push('port = ?')
        params.push(payload.port)
      }
      if (payload.username !== undefined) {
        updates.push('username = ?')
        params.push(payload.username)
      }
      if (payload.password !== undefined) {
        updates.push('password = ?')
        params.push(payload.password)
      }

      if (updates.length === 0) {
        return { success: false, error: 'No updates provided' }
      }

      updates.push('updated_at = ?')
      params.push(new Date().toISOString())
      params.push(payload.id)

      db.run(
        `UPDATE proxies SET ${updates.join(', ')} WHERE id = ?`,
        params
      )

      logger.info('Proxy updated', { id: payload.id })

      return { success: true }
    } catch (error) {
      logger.error('Failed to update proxy', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Delete proxy
  ipcMain.handle(IpcChannels.PROXY_DELETE, async (event, payload: { id: string }) => {
    try {
      db.run('DELETE FROM proxies WHERE id = ?', [payload.id])

      logger.info('Proxy deleted', { id: payload.id })

      return { success: true }
    } catch (error) {
      logger.error('Failed to delete proxy', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Verify proxy
  ipcMain.handle(IpcChannels.PROXY_VERIFY, async (event, payload: { id: string }) => {
    try {
      // TODO: Implement actual proxy verification
      logger.info('Proxy verification requested', { id: payload.id })

      db.run(
        `UPDATE proxies SET is_alive = 1, last_tested_at = ?, failure_count = 0, updated_at = ? WHERE id = ?`,
        [new Date().toISOString(), new Date().toISOString(), payload.id]
      )

      return { success: true, data: { isAlive: true } }
    } catch (error) {
      logger.error('Failed to verify proxy', { error })
      return { success: false, error: (error as Error).message }
    }
  })
}

/**
 * Setup IPC handlers for group operations
 */
function setupGroupHandlers(): void {
  const db = getDatabase()

  // Create group
  ipcMain.handle(IpcChannels.GROUP_CREATE, async (event, payload: GroupCreatePayload) => {
    try {
      const { v4: uuidv4 } = await import('uuid')
      const id = uuidv4()
      const timestamp = new Date().toISOString()

      const result = db.run(
        `INSERT INTO groups (id, name, description, color, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, payload.name, payload.description || null, payload.color || '#3B82F6', timestamp, timestamp]
      )

      logger.info('Group created', { id, name: payload.name })

      return { success: true, data: { id, ...payload, profileCount: 0 } }
    } catch (error) {
      logger.error('Failed to create group', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Get group by ID
  ipcMain.handle(IpcChannels.GROUP_GET, async (event, payload: { id: string }) => {
    try {
      const result = db.get<Group>(
        `SELECT * FROM groups WHERE id = ?`,
        [payload.id]
      )

      if (result.data) {
        return { success: true, data: result.data }
      }
      return { success: false, error: 'Group not found' }
    } catch (error) {
      logger.error('Failed to get group', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // List groups
  ipcMain.handle(IpcChannels.GROUP_LIST, async () => {
    try {
      const result = db.query<Group>(
        `SELECT * FROM groups ORDER BY created_at DESC`
      )

      return { success: true, data: { groups: result.data || [] } }
    } catch (error) {
      logger.error('Failed to list groups', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Update group
  ipcMain.handle(IpcChannels.GROUP_UPDATE, async (event, payload: GroupUpdatePayload) => {
    try {
      const updates: string[] = []
      const params: unknown[] = []

      if (payload.name !== undefined) {
        updates.push('name = ?')
        params.push(payload.name)
      }
      if (payload.description !== undefined) {
        updates.push('description = ?')
        params.push(payload.description)
      }
      if (payload.color !== undefined) {
        updates.push('color = ?')
        params.push(payload.color)
      }

      if (updates.length === 0) {
        return { success: false, error: 'No updates provided' }
      }

      updates.push('updated_at = ?')
      params.push(new Date().toISOString())
      params.push(payload.id)

      db.run(
        `UPDATE groups SET ${updates.join(', ')} WHERE id = ?`,
        params
      )

      logger.info('Group updated', { id: payload.id })

      return { success: true }
    } catch (error) {
      logger.error('Failed to update group', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  // Delete group
  ipcMain.handle(IpcChannels.GROUP_DELETE, async (event, payload: { id: string }) => {
    try {
      db.run('DELETE FROM groups WHERE id = ?', [payload.id])

      logger.info('Group deleted', { id: payload.id })

      return { success: true }
    } catch (error) {
      logger.error('Failed to delete group', { error })
      return { success: false, error: (error as Error).message }
    }
  })
}

/**
 * Setup IPC handlers for browser operations
 */
function setupBrowserHandlers(): void {
  ipcMain.handle(IpcChannels.BROWSER_START, async (event, payload: BrowserStartPayload) => {
    // This is handled by profile start for now
    return { success: false, error: 'Use profile:start instead' }
  })

  ipcMain.handle(IpcChannels.BROWSER_STOP, async (event, profileId: string) => {
    // This is handled by profile stop for now
    return { success: false, error: 'Use profile:stop instead' }
  })

  ipcMain.handle(IpcChannels.BROWSER_GET_STATUS, async (event, payload: { profileId: string }) => {
    try {
      const db = getDatabase()
      const result = db.get<{ status: string; port?: number; pid?: number }>(
        `SELECT status, port, pid FROM browser_instances WHERE profile_id = ? ORDER BY created_at DESC LIMIT 1`,
        [payload.profileId]
      )

      if (result.data) {
        return {
          success: true,
          data: {
            profileId: payload.profileId,
            status: result.data.status,
            port: result.data.port || 0,
            pid: result.data.pid || 0
          }
        }
      }
      return { success: false, error: 'Browser instance not found' }
    } catch (error) {
      logger.error('Failed to get browser status', { error })
      return { success: false, error: (error as Error).message }
    }
  })
}

/**
 * Setup IPC handlers for settings operations
 */
function setupSettingsHandlers(): void {
  const db = getDatabase()

  ipcMain.handle(IpcChannels.SETTINGS_GET, async (event, payload: SettingsGetPayload) => {
    try {
      const result = db.get<{ value: string }>(
        `SELECT value FROM settings WHERE key = ?`,
        [payload.key]
      )

      if (result.data) {
        return { success: true, data: result.data.value }
      }
      return { success: false, error: 'Setting not found' }
    } catch (error) {
      logger.error('Failed to get setting', { error })
      return { success: false, error: (error as Error).message }
    }
  })

  ipcMain.handle(IpcChannels.SETTINGS_SET, async (event, payload: SettingsSetPayload) => {
    try {
      db.run(
        `INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)`,
        [payload.key, payload.value, new Date().toISOString()]
      )

      logger.info('Setting updated', { key: payload.key })

      return { success: true }
    } catch (error) {
      logger.error('Failed to set setting', { error })
      return { success: false, error: (error as Error).message }
    }
  })
}

/**
 * Setup IPC handlers for app operations
 */
function setupAppHandlers(): void {
  ipcMain.handle(IpcChannels.APP_QUIT, async () => {
    app.quit()
    return { success: true }
  })

  ipcMain.handle(IpcChannels.APP_MINIMIZE, async () => {
    mainWindow?.minimize()
    return { success: true }
  })

  ipcMain.handle(IpcChannels.APP_MAXIMIZE, async () => {
    if (mainWindow) {
      if (mainWindow.isMaximized()) {
        mainWindow.unmaximize()
      } else {
        mainWindow.maximize()
      }
    }
    return { success: true }
  })
}

/**
 * Setup IPC handlers for log operations
 */
function setupLogHandlers(): void {
  ipcMain.handle(IpcChannels.LOG_GET_RECENT, async (event, payload: { limit?: number; level?: string }) => {
    try {
      const limit = payload?.limit || 100
      const level = payload?.level

      const entries = await logger.getRecentLogEntries(limit, level)
      return { success: true, data: entries }
    } catch (error) {
      logger.error('Failed to get recent logs', { error })
      return { success: false, error: (error as Error).message }
    }
  })
}

/**
 * Initialize application
 */
async function initialize(): Promise<void> {
  try {
    // Ensure required directories exist
    config.ensureDirectories()

    // Initialize database
    initializeDatabase()
    logger.info('Database initialized')

    // Setup all IPC handlers
    setupProfileHandlers()
    setupProxyHandlers()
    setupGroupHandlers()
    setupBrowserHandlers()
    setupSettingsHandlers()
    setupAppHandlers()
    setupLogHandlers()

    logger.info('IPC handlers initialized')

    // Create main window
    createWindow()

    logger.info('Application initialized successfully')
  } catch (error) {
    logger.error('Failed to initialize application', { error })
    process.exit(1)
  }
}

/**
 * Application lifecycle handlers
 */
app.whenReady().then(async () => {
  await initialize()
})

app.on('window-all-closed', () => {
  // On macOS, commonly applications stay active until user quits explicitly
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  // On macOS, commonly recreate window when dock icon is clicked
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', { error })
})

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', { reason })
})

// Handle SIGHUP and SIGTERM for graceful shutdown
process.on('SIGHUP', () => {
  app.quit()
})

process.on('SIGTERM', () => {
  app.quit()
})
