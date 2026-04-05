const { app, BrowserWindow } = require('electron')
const path = require('path')

const { initDb }      = require('./db/index')
const { registerAll } = require('./ipc/index')

// ─── Environment detection ────────────────────────────────────────────────────
const isDev = !app.isPackaged

// ─── Helper: resolve icon path ────────────────────────────────────────────────
function getIconPath() {
  if (isDev) return path.join(__dirname, '../public/icon.png')
  return path.join(process.resourcesPath, 'public', 'icon.png')
}

// ─── Window management ────────────────────────────────────────────────────────
let mainWindow = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width:          1280,
    height:         800,
    minWidth:       900,
    minHeight:      600,
    frame:          false,
    titleBarStyle:  'hidden',
    backgroundColor: '#0f1117',
    webPreferences: {
      preload:          path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration:  false,
      sandbox:          false,
      devTools:         isDev,
    },
    icon: getIconPath(),
    show: false,
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
    if (isDev) mainWindow.webContents.openDevTools()
  })

  if (isDev) {
    loadWithRetry('http://127.0.0.1:5173', 30)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => { mainWindow = null })
}

/**
 * Retry loading URL until Vite dev server is ready.
 */
function loadWithRetry(url, retriesLeft) {
  if (!mainWindow) return
  mainWindow.loadURL(url).catch((err) => {
    const retryable = ['ERR_EMPTY_RESPONSE', 'ERR_CONNECTION_REFUSED', 'ERR_CONNECTION_RESET']
    if (retryable.some(c => err.message?.includes(c)) && retriesLeft > 0) {
      console.log(`[main] Vite chưa sẵn sàng, thử lại... (còn ${retriesLeft})`)
      setTimeout(() => loadWithRetry(url, retriesLeft - 1), 1000)
    } else {
      console.error('[main] Không thể load URL:', err.message)
    }
  })
}

// ─── App lifecycle ────────────────────────────────────────────────────────────
app.whenReady().then(() => {
  // 1. Initialize database
  initDb()

  // 2. Create window
  createWindow()

  // 3. Register all IPC handlers (after window is created)
  registerAll(mainWindow)

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
