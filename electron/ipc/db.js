/**
 * electron/ipc/db.js
 *
 * IPC handlers for SQLite CRUD operations.
 * All handlers use better-sqlite3 synchronous API (fast, no callback hell).
 */

const { ipcMain, dialog } = require('electron')
const { getDb }           = require('../db/index')
const fs                  = require('fs')
const path                = require('path')

function register() {
  // ── LINKS ────────────────────────────────────────────────────────────────

  /** Get all links ordered by newest first */
  ipcMain.handle('gotit:links:getAll', () => {
    return getDb().prepare('SELECT * FROM gotit_links ORDER BY id DESC').all()
  })

  /** Add multiple links. Silently ignores duplicates. Returns { inserted } */
  ipcMain.handle('gotit:links:add', (_, links) => {
    const stmt = getDb().prepare(
      'INSERT OR IGNORE INTO gotit_links (link, short_code) VALUES (?, ?)'
    )
    const insertMany = getDb().transaction((items) => {
      let inserted = 0
      for (const item of items) {
        inserted += stmt.run(item.link, item.short_code).changes
      }
      return inserted
    })
    return { inserted: insertMany(links) }
  })

  /** Delete links by id array */
  ipcMain.handle('gotit:links:delete', (_, ids) => {
    const stmt = getDb().prepare('DELETE FROM gotit_links WHERE id = ?')
    getDb().transaction((items) => { for (const id of items) stmt.run(id) })(ids)
    return { ok: true }
  })

  /** Delete all unused links */
  ipcMain.handle('gotit:links:clearUnused', () => {
    const changes = getDb().prepare("DELETE FROM gotit_links WHERE status = 'unused'").run().changes
    return { deleted: changes }
  })

  /** Delete ALL links */
  ipcMain.handle('gotit:links:clearAll', () => {
    const changes = getDb().prepare('DELETE FROM gotit_links').run().changes
    return { deleted: changes }
  })

  /** Update link status (called internally by automation, exposed for UI too) */
  ipcMain.handle('gotit:links:setStatus', (_, { id, status, phone, errorMsg, voucherId, value }) => {
    getDb().prepare(
      'UPDATE gotit_links SET status=?, phone=?, error_msg=?, voucher_id=?, value=? WHERE id=?'
    ).run(status, phone ?? '', errorMsg ?? '', voucherId ?? null, value ?? null, id)
    return { ok: true }
  })

  // ── PHONES ────────────────────────────────────────────────────────────────

  /** Get all phones ordered by creation */
  ipcMain.handle('gotit:phones:getAll', () => {
    return getDb().prepare('SELECT * FROM gotit_phones ORDER BY id ASC').all()
  })

  /** Add multiple phones. Silently ignores duplicates. Returns { inserted } */
  ipcMain.handle('gotit:phones:add', (_, phones) => {
    const stmt = getDb().prepare(
      'INSERT OR IGNORE INTO gotit_phones (phone, network_id, network_name, amount) VALUES (?, ?, ?, ?)'
    )
    const insertMany = getDb().transaction((items) => {
      let inserted = 0
      for (const item of items) {
        inserted += stmt.run(item.phone, item.network_id, item.network_name, item.amount ?? 10000).changes
      }
      return inserted
    })
    return { inserted: insertMany(phones) }
  })

  /** Delete phones by id array */
  ipcMain.handle('gotit:phones:delete', (_, ids) => {
    const stmt = getDb().prepare('DELETE FROM gotit_phones WHERE id = ?')
    getDb().transaction((items) => { for (const id of items) stmt.run(id) })(ids)
    return { ok: true }
  })

  /** Update carrier for a phone */
  ipcMain.handle('gotit:phones:updateNetwork', (_, { id, network_id, network_name }) => {
    getDb().prepare('UPDATE gotit_phones SET network_id=?, network_name=? WHERE id=?')
      .run(network_id, network_name, id)
    return { ok: true }
  })

  /** Update target amount for a phone */
  ipcMain.handle('gotit:phones:updateAmount', (_, { id, amount }) => {
    const val = Math.max(10000, Math.round(amount / 10000) * 10000) // round to nearest 10000
    getDb().prepare('UPDATE gotit_phones SET amount=?, done=CASE WHEN redeemed >= ? THEN 1 ELSE 0 END WHERE id=?')
      .run(val, val, id)
    return { ok: true }
  })

  /** Delete all pending (not done) phones */
  ipcMain.handle('gotit:phones:clearPending', () => {
    const changes = getDb().prepare('DELETE FROM gotit_phones WHERE done=0').run().changes
    return { deleted: changes }
  })

  /** Delete ALL phones */
  ipcMain.handle('gotit:phones:clearAll', () => {
    const changes = getDb().prepare('DELETE FROM gotit_phones').run().changes
    return { deleted: changes }
  })

  // ── STATS ─────────────────────────────────────────────────────────────────

  ipcMain.handle('gotit:stats', () => {
    const db = getDb()
    const links = db.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status='unused'  THEN 1 ELSE 0 END) AS unused,
        SUM(CASE WHEN status='used'    THEN 1 ELSE 0 END) AS used,
        SUM(CASE WHEN status='active'  THEN 1 ELSE 0 END) AS active,
        SUM(CASE WHEN status='error'   THEN 1 ELSE 0 END) AS error
      FROM gotit_links
    `).get()
    const phones = db.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN done=0 THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN done=1 THEN 1 ELSE 0 END) AS done
      FROM gotit_phones
    `).get()
    return { links, phones }
  })

  // ── EXPORT ────────────────────────────────────────────────────────────────

  /**
   * Count rows to be exported (for preview in modal).
   * status: 'all' | 'unused' | 'used' | 'error' | 'active'
   */
  ipcMain.handle('gotit:links:exportCount', (_, { status }) => {
    const db = getDb()
    if (status === 'all') {
      return { count: db.prepare('SELECT COUNT(*) AS n FROM gotit_links').get().n }
    }
    return { count: db.prepare('SELECT COUNT(*) AS n FROM gotit_links WHERE status=?').get(status).n }
  })

  /**
   * Export links to a .txt file via OS save dialog.
   * formatShort: true = short codes only, false = full URLs
   * deleteAfter: delete exported rows after writing
   */
  ipcMain.handle('gotit:links:export', async (_, { status, formatShort, deleteAfter }) => {
    const db = getDb()
    const rows = status === 'all'
      ? db.prepare('SELECT * FROM gotit_links ORDER BY id ASC').all()
      : db.prepare('SELECT * FROM gotit_links WHERE status=? ORDER BY id ASC').all(status)

    if (rows.length === 0) return { ok: false, reason: 'Không có dữ liệu', count: 0 }

    const { canceled, filePath } = await dialog.showSaveDialog({
      title:       'Xuất Links Gotit',
      defaultPath: `gotit-links-${status}-${Date.now()}.txt`,
      filters:     [{ name: 'Text', extensions: ['txt'] }],
    })
    if (canceled || !filePath) return { ok: false, reason: 'Hủy', count: 0 }

    const content = rows.map(r => formatShort ? r.short_code : r.link).join('\n')
    fs.writeFileSync(filePath, content, 'utf8')

    if (deleteAfter) {
      const del = db.prepare('DELETE FROM gotit_links WHERE id=?')
      db.transaction(ids => { for (const id of ids) del.run(id) })(rows.map(r => r.id))
    }

    return { ok: true, count: rows.length, filePath }
  })

  /**
   * Count phone rows to be exported.
   * status: 'all' | 'pending' | 'done'
   */
  ipcMain.handle('gotit:phones:exportCount', (_, { status }) => {
    const db = getDb()
    if (status === 'all')     return { count: db.prepare('SELECT COUNT(*) AS n FROM gotit_phones').get().n }
    if (status === 'pending') return { count: db.prepare('SELECT COUNT(*) AS n FROM gotit_phones WHERE done=0').get().n }
    if (status === 'done')    return { count: db.prepare('SELECT COUNT(*) AS n FROM gotit_phones WHERE done=1').get().n }
    return { count: 0 }
  })

  /**
   * Export phones to a .txt file via OS save dialog.
   * formatDetail: false = phone only, true = phone|network|amount|redeemed
   * deleteAfter: delete exported rows after writing
   */
  ipcMain.handle('gotit:phones:export', async (_, { status, formatDetail, deleteAfter }) => {
    const db = getDb()
    let rows
    if (status === 'all')     rows = db.prepare('SELECT * FROM gotit_phones ORDER BY id ASC').all()
    else if (status === 'pending') rows = db.prepare('SELECT * FROM gotit_phones WHERE done=0 ORDER BY id ASC').all()
    else if (status === 'done')    rows = db.prepare('SELECT * FROM gotit_phones WHERE done=1 ORDER BY id ASC').all()
    else rows = []

    if (rows.length === 0) return { ok: false, reason: 'Không có dữ liệu', count: 0 }

    const { canceled, filePath } = await dialog.showSaveDialog({
      title:       'Xuất Số Điện Thoại',
      defaultPath: `gotit-phones-${status}-${Date.now()}.txt`,
      filters:     [{ name: 'Text', extensions: ['txt'] }],
    })
    if (canceled || !filePath) return { ok: false, reason: 'Hủy', count: 0 }

    const content = rows.map(r =>
      formatDetail
        ? `${r.phone}|${r.redeemed ?? 0}`
        : r.phone
    ).join('\n')
    fs.writeFileSync(filePath, content, 'utf8')

    if (deleteAfter) {
      const del = db.prepare('DELETE FROM gotit_phones WHERE id=?')
      db.transaction(ids => { for (const id of ids) del.run(id) })(rows.map(r => r.id))
    }

    return { ok: true, count: rows.length, filePath }
  })
}

module.exports = { register }
