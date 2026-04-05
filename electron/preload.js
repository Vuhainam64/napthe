const { contextBridge, ipcRenderer } = require('electron')

/**
 * Secure IPC bridge exposed to renderer process.
 * All Electron APIs must go through here (contextIsolation = true).
 */
contextBridge.exposeInMainWorld('electron', {
  // ── Window controls ──────────────────────────────────────────────────────
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close:    () => ipcRenderer.send('window:close'),
  },

  // ── Shell ────────────────────────────────────────────────────────────────
  shell: {
    openExternal: (url) => ipcRenderer.send('shell:openExternal', url),
  },

  // ── Generic IPC (for future expansion) ───────────────────────────────────
  invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
  send:   (channel, ...args) => ipcRenderer.send(channel, ...args),
  on:     (channel, callback) => {
    const subscription = (_event, ...args) => callback(...args)
    ipcRenderer.on(channel, subscription)
    return () => ipcRenderer.removeListener(channel, subscription)
  },
})
