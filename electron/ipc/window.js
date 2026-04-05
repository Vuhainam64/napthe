/**
 * electron/ipc/window.js
 *
 * IPC handlers for window control + shell.
 * Extracted from main.js to keep it clean.
 */

const { ipcMain, shell } = require('electron')

function register(mainWindow) {
  ipcMain.on('window:minimize', () => mainWindow?.minimize())
  ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) mainWindow.unmaximize()
    else mainWindow?.maximize()
  })
  ipcMain.on('window:close',    () => mainWindow?.close())
  ipcMain.on('shell:openExternal', (_, url) => shell.openExternal(url))
}

module.exports = { register }
