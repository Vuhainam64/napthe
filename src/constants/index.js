/**
 * APP CONSTANTS
 * Tập trung tất cả magic strings, config values ở một nơi.
 */

// ── App info ────────────────────────────────────────────────────────────────
export const APP_NAME    = 'Nạp thẻ'
export const APP_VERSION = '1.0.0'

// ── Route paths ─────────────────────────────────────────────────────────────
export const ROUTES = {
  HOME:         '/',
  GOTIT:        '/gotit',
  // SMS_TRANSFER: '/sms-transfer',  // uncomment khi thêm tab mới
}

// ── Local storage keys ───────────────────────────────────────────────────────
export const STORAGE_KEYS = {
  GOTIT_CONFIG: 'napthe_gotit_config',
}

// ── Status values ────────────────────────────────────────────────────────────
export const STATUS = {
  IDLE:    'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR:   'error',
}
