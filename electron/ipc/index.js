/**
 * electron/ipc/index.js
 *
 * Central IPC registry. Import and register all handler groups here.
 * Called once from main.js after window is created.
 */

const windowHandlers = require('./window')
const dbHandlers     = require('./db')
const gotitHandlers  = require('./gotit-api')

/**
 * @param {Electron.BrowserWindow} mainWindow
 */
function registerAll(mainWindow) {
  windowHandlers.register(mainWindow)
  dbHandlers.register()
  gotitHandlers.register(mainWindow)
  console.log('[IPC] All handlers registered.')
}

module.exports = { registerAll }
