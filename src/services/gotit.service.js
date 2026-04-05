/**
 * src/services/gotit.service.js
 *
 * Frontend IPC bridge for Gotit feature.
 * All calls go through window.electron.invoke → Electron main process.
 * NEVER call APIs directly from renderer (CORS).
 */

const ipc = (channel, ...args) => window.electron?.invoke(channel, ...args)

// ── Links ────────────────────────────────────────────────────────────────────
export const linksDB = {
  /** @returns {Promise<Array>} */
  getAll:       ()         => ipc('gotit:links:getAll'),
  /** @param {{ link: string, short_code: string }[]} links */
  add:          (links)    => ipc('gotit:links:add', links),
  /** @param {number[]} ids */
  delete:       (ids)      => ipc('gotit:links:delete', ids),
  clearUnused:  ()         => ipc('gotit:links:clearUnused'),
  clearAll:     ()         => ipc('gotit:links:clearAll'),
}

// ── Phones ────────────────────────────────────────────────────────────────────
export const phonesDB = {
  /** @returns {Promise<Array>} */
  getAll:         ()       => ipc('gotit:phones:getAll'),
  /** @param {{ phone: string, network_id: number, network_name: string, amount: number }[]} phones */
  add:            (phones) => ipc('gotit:phones:add', phones),
  /** @param {number[]} ids */
  delete:         (ids)    => ipc('gotit:phones:delete', ids),
  updateNetwork:  (data)   => ipc('gotit:phones:updateNetwork', data),
  /** @param {{ id: number, amount: number }} data */
  updateAmount:   (data)   => ipc('gotit:phones:updateAmount', data),
  clearPending:   ()       => ipc('gotit:phones:clearPending'),
  clearAll:       ()       => ipc('gotit:phones:clearAll'),
}

// ── Stats ────────────────────────────────────────────────────────────────────
export const getStats = () => ipc('gotit:stats')

// ── Automation ────────────────────────────────────────────────────────────────
export const automation = {
  /** @param {{ concurrency?: number, delaySeconds?: number }} config */
  start:  (config = {}) => ipc('gotit:run:start', config),
  stop:   ()             => ipc('gotit:run:stop'),
  status: ()             => ipc('gotit:run:status'),
}

// ── Export ────────────────────────────────────────────────────────────────────
export const exportService = {
  /** @param {'all'|'unused'|'used'|'error'|'active'} status */
  linksCount:  (status) => ipc('gotit:links:exportCount',  { status }),
  /** @param {{ status: string, formatShort: bool, deleteAfter: bool }} opts */
  links:       (opts)   => ipc('gotit:links:export',       opts),
  /** @param {'all'|'pending'|'done'} status */
  phonesCount: (status) => ipc('gotit:phones:exportCount', { status }),
  /** @param {{ status: string, formatDetail: bool, deleteAfter: bool }} opts */
  phones:      (opts)   => ipc('gotit:phones:export',      opts),
}


// ── Link parsing helper (pure JS, no IPC needed) ─────────────────────────────
/**
 * Parse raw text input and extract valid Gotit links.
 * Accepts one link per line or space-separated.
 * @param {string} text
 * @returns {{ link: string, short_code: string }[]}
 */
export function parseGotitLinks(text) {
  const results = []
  const seen    = new Set()
  const lines   = text.split(/[\n\s,]+/).map(l => l.trim()).filter(Boolean)

  for (const line of lines) {
    // Accept full URL or just the short code
    const match = line.match(/(?:https?:\/\/v\.gotit\.vn\/)?([A-Za-z0-9]{6,12})\s*$/)
    if (!match) continue

    const short_code = match[1]
    const link       = `https://v.gotit.vn/${short_code}`

    if (!seen.has(short_code)) {
      seen.add(short_code)
      results.push({ link, short_code })
    }
  }

  return results
}
