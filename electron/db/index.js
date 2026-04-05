/**
 * electron/db/index.js
 *
 * SQLite database initialization via better-sqlite3.
 * Runs in Main process only — never import in renderer.
 *
 * DB file stored in: %APPDATA%\NapThe\napthe.db  (app.getPath('userData'))
 */

const Database = require('better-sqlite3')
const { app }  = require('electron')
const path     = require('path')

let db = null

/**
 * Returns the initialized DB instance.
 * Must call initDb() before using this.
 */
function getDb() {
  if (!db) throw new Error('[DB] Not initialized — call initDb() first')
  return db
}

/**
 * Initialize the SQLite database and create tables if not exist.
 * Call once inside app.whenReady().
 */
function initDb() {
  const dbPath = path.join(app.getPath('userData'), 'napthe.db')
  console.log('[DB] Opening database at:', dbPath)

  db = new Database(dbPath)

  // Performance settings
  db.pragma('journal_mode = WAL')
  db.pragma('synchronous = NORMAL')
  db.pragma('foreign_keys = ON')

  db.exec(`
    CREATE TABLE IF NOT EXISTS gotit_links (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      link       TEXT UNIQUE NOT NULL,
      short_code TEXT NOT NULL,
      voucher_id INTEGER DEFAULT NULL,
      value      INTEGER DEFAULT NULL,
      status     TEXT    DEFAULT 'unused',
      phone      TEXT    DEFAULT '',
      error_msg  TEXT    DEFAULT '',
      created_at TEXT    DEFAULT (datetime('now', 'localtime'))
    );

    CREATE TABLE IF NOT EXISTS gotit_phones (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      phone        TEXT    UNIQUE NOT NULL,
      network_id   INTEGER NOT NULL,
      network_name TEXT    NOT NULL,
      amount       INTEGER DEFAULT 10000,
      redeemed     INTEGER DEFAULT 0,
      done         INTEGER DEFAULT 0,
      created_at   TEXT    DEFAULT (datetime('now', 'localtime'))
    );

    CREATE INDEX IF NOT EXISTS idx_links_status ON gotit_links(status);
    CREATE INDEX IF NOT EXISTS idx_phones_done  ON gotit_phones(done);
  `)

  // Safe migration: add columns if they don't exist yet (existing DB support)
  const migrations = [
    "ALTER TABLE gotit_phones ADD COLUMN amount   INTEGER DEFAULT 10000",
    "ALTER TABLE gotit_phones ADD COLUMN redeemed INTEGER DEFAULT 0",
  ]
  for (const sql of migrations) {
    try { db.exec(sql) } catch { /* column already exists */ }
  }

  console.log('[DB] Tables ready.')
  return db
}

module.exports = { initDb, getDb }
