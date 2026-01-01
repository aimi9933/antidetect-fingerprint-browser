import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'node:path'
import db from '../database/sqlite'
import logger from './utils/logger'
import { isDev } from './utils/config'

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.js
// │
process.env.DIST = path.join(__dirname, '../dist')
process.env.VITE_PUBLIC = app.isPackaged ? process.env.DIST : path.join(process.env.DIST, '../public')


let win: BrowserWindow | null

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date()).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(process.env.DIST, 'index.html'))
  }
}

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

async function initApp() {
  try {
    await db.init();
    logger.info('Database initialized successfully');
    
    // Set up IPC handlers
    setupIpcHandlers();
    
    createWindow();
  } catch (err) {
    logger.error('Failed to initialize application', err);
    app.quit();
  }
}

function setupIpcHandlers() {
  ipcMain.handle('profile:list', async () => {
    try {
      const profiles = await db.all('SELECT * FROM profiles');
      return { success: true, data: profiles };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  });

  // Add more handlers as needed
}

app.whenReady().then(initApp)

// Declare VITE_DEV_SERVER_URL for TypeScript
declare global {
  var VITE_DEV_SERVER_URL: string | undefined
}
