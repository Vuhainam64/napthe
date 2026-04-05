/**
 * electron/ipc/gotit-api.js
 *
 * Gotit voucher automation engine — multi-threaded (concurrent workers).
 *
 * Architecture:
 *   - N workers run concurrently via Promise.all
 *   - Each worker claims a PHONE from the queue (lock via Set to avoid conflicts)
 *   - Each worker loops, claiming LINKS until the phone's target amount is met
 *   - Link claiming is atomic (DB transaction) — safe against concurrent workers
 *
 * Config (passed via gotit:run:start):
 *   concurrency   — how many phones to process simultaneously (1-10, default 1)
 *   delaySeconds  — seconds between each link for a worker (1-60, default 2.5)
 */

const { ipcMain } = require('electron')
const { getDb }   = require('../db/index')
const axios       = require('axios')
const crypto      = require('crypto')

// ── Runtime state ─────────────────────────────────────────────────────────────
let isRunning      = false
let mainWindow     = null
const activePhoneIds = new Set() // phone IDs currently claimed by a worker

// ── HTTP client ───────────────────────────────────────────────────────────────
const VISITOR_ID = crypto.randomBytes(16).toString('hex')

const http = axios.create({
  baseURL: 'https://openapi.gotit.vn',
  timeout: 15000,
  headers: {
    'accept':          'application/json',
    'accept-language': 'en-US,en;q=0.9',
    'origin':          'https://v.gotit.vn',
    'referer':         'https://v.gotit.vn/',
    'user-agent':      'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Mobile Safari/537.36 Edg/146.0.0.0',
    'x-visitor-id':    VISITOR_ID,
    'x-localization':  'vi',
    'dnt':             '1',
  },
})

// ── Utils ─────────────────────────────────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms))

function formatDateTime(d = new Date()) {
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

// ── IPC-to-renderer helpers ───────────────────────────────────────────────────
function sendLog(type, message, workerId = null) {
  const prefix = workerId ? `[W${workerId}] ` : ''
  mainWindow?.webContents.send('gotit:log', {
    type, message: prefix + message, time: new Date().toISOString(),
  })
}

function sendProgress(payload) {
  mainWindow?.webContents.send('gotit:progress', payload)
}

// ── Concurrency-safe DB helpers ───────────────────────────────────────────────

/**
 * Atomically claim one unused link.
 * Returns the link row if successfully claimed, null if none available or race lost.
 */
function claimLink() {
  const db = getDb()
  return db.transaction(() => {
    const link = db.prepare("SELECT * FROM gotit_links WHERE status='unused' LIMIT 1").get()
    if (!link) return null
    const claimed = db.prepare("UPDATE gotit_links SET status='active' WHERE id=? AND status='unused'").run(link.id).changes
    return claimed ? link : null
  })()
}

/**
 * Claim the next pending phone not already being processed.
 * Returns the phone row or null.
 */
function claimPhone() {
  const db = getDb()
  const pending = db.prepare(
    'SELECT * FROM gotit_phones WHERE done=0 AND redeemed < amount ORDER BY id ASC'
  ).all()
  for (const phone of pending) {
    if (!activePhoneIds.has(phone.id)) {
      activePhoneIds.add(phone.id)
      return phone
    }
  }
  return null
}

// ── API calls ─────────────────────────────────────────────────────────────────
const getVoucherInfo = sc => http.get(`/voucher/v1/v/${sc}`).then(r => r.data)

const sendEvents = (sc, voucherId, brandId) =>
  http.post(`/voucher/v1/v/${sc}/send-events`, {
    type: 3, voucher_ids: [voucherId], group_id: '',
    datetime: formatDateTime(), brand_id: brandId,
  }).then(r => r.data)

const redeemVoucher = (sc, { voucherId, brandId, telecomName, phone }) =>
  http.post(`/voucher/v1/v/${sc}/redeem-voucher`, {
    brand_id: brandId, voucher_id: voucherId,
    topup_type: 'topup', telecom_name: telecomName, phone,
  }).then(r => r.data)

// ── Core pair processor ───────────────────────────────────────────────────────
async function processOnePair(link, phone, workerId) {
  const db = getDb()
  const { short_code, id: linkId } = link

  sendLog('info', `Kiểm tra ${short_code} -> ${phone.phone}`, workerId)
  sendProgress({ type: 'link_active', linkId })

  try {
    // Step 1: Voucher info
    const info = await getVoucherInfo(short_code)
    if (!info.status) throw new Error('Không lấy được thông tin voucher')

    const { voucher_id, value, state } = info.data
    db.prepare('UPDATE gotit_links SET voucher_id=?, value=? WHERE id=?').run(voucher_id, value, linkId)

    if (state === 4) {
      sendLog('warn', `Link đã dùng rồi`, workerId)
      db.prepare("UPDATE gotit_links SET status='used' WHERE id=?").run(linkId)
      sendProgress({ type: 'link_already_used', linkId })
      return { success: false, reason: 'already_used' }
    }

    // Step 2: Events
    await sendEvents(short_code, voucher_id, phone.network_id)
    await sleep(600)

    // Step 3: Redeem
    const redeemRes = await redeemVoucher(short_code, {
      voucherId: voucher_id, brandId: phone.network_id,
      telecomName: phone.network_name, phone: phone.phone,
    })
    if (!redeemRes.status) throw new Error(redeemRes.message || 'Redeem thất bại')
    await sleep(1200)

    // Step 4: Verify
    const verify  = await getVoucherInfo(short_code)
    const matched = (verify.data?.used_voucher_info ?? []).some(u => u.phone === phone.phone)

    if (!matched) throw new Error('Không xác nhận được giao dịch')

    // ── Success ──
    sendLog('success', `+${value.toLocaleString('vi')}đ -> ${phone.phone}`, workerId)
    db.prepare("UPDATE gotit_links SET status='used', phone=? WHERE id=?").run(phone.phone, linkId)
    db.prepare('UPDATE gotit_phones SET redeemed = redeemed + ? WHERE id=?').run(value, phone.id)

    const updated = db.prepare('SELECT redeemed, amount FROM gotit_phones WHERE id=?').get(phone.id)
    const isDone  = updated.redeemed >= updated.amount
    if (isDone) {
      db.prepare('UPDATE gotit_phones SET done=1 WHERE id=?').run(phone.id)
      sendLog('success', `Hoàn thành: ${phone.phone} đã đủ ${updated.amount.toLocaleString('vi')}đ`, workerId)
    }

    sendProgress({ type: 'success', linkId, phoneId: phone.id, value,
      phone: phone.phone, redeemed: updated.redeemed, amount: updated.amount, isDone })
    return { success: true, value, isDone, redeemed: updated.redeemed, amount: updated.amount }

  } catch (err) {
    const msg = err.response?.data?.message || err.message || 'Lỗi không xác định'
    sendLog('error', `Lỗi: ${msg}`, workerId)
    db.prepare("UPDATE gotit_links SET status='error', error_msg=? WHERE id=?").run(msg, linkId)
    sendProgress({ type: 'error', linkId, error: msg })
    return { success: false, reason: msg }
  }
}

// ── Single worker loop ────────────────────────────────────────────────────────
async function runWorker(workerId, config) {
  sendLog('info', `Worker ${workerId} bắt đầu`, null)
  const db = getDb()
  let processed = 0, succeeded = 0

  while (isRunning) {
    // Claim a phone
    const phone = claimPhone()
    if (!phone) {
      sendLog('info', `W${workerId}: Không còn SĐT`, null)
      break
    }

    try {
      const fresh = () => db.prepare('SELECT redeemed, amount, done FROM gotit_phones WHERE id=?').get(phone.id)

      sendLog('info', `W${workerId} -> ${phone.phone} (cần ${phone.amount.toLocaleString('vi')}đ)`, null)

      // Keep claiming links until phone target met or no links
      while (isRunning) {
        const cur = fresh()
        if (!cur || cur.done || cur.redeemed >= cur.amount) break

        const remaining = cur.amount - cur.redeemed
        sendLog('info', `W${workerId}: còn thiếu ${remaining.toLocaleString('vi')}đ`, null)

        const link = claimLink()
        if (!link) {
          sendLog('warn', `W${workerId}: Hết link (${phone.phone} chưa đủ tiền)`, null)
          isRunning = false // signal all workers: no more links
          break
        }

        const result = await processOnePair(link, phone, workerId)
        processed++
        if (result.success) succeeded++

        if (result.isDone) break

        // delay between each link for this slot
        if (isRunning) await sleep(config.delay)
      }

    } finally {
      activePhoneIds.delete(phone.id)
    }

    // Small yield between phones
    if (isRunning) await sleep(200)
  }

  sendLog('info', `Worker ${workerId} xong: ${processed} link, ${succeeded} thành công`, null)
  return { processed, succeeded }
}

// ── Main orchestrator ─────────────────────────────────────────────────────────
async function runAutomation(config) {
  const db = getDb()
  isRunning = true
  activePhoneIds.clear()

  const totalLinks  = db.prepare("SELECT COUNT(*) AS n FROM gotit_links WHERE status='unused'").get().n
  const totalPhones = db.prepare('SELECT COUNT(*) AS n FROM gotit_phones WHERE done=0 AND redeemed < amount').get().n

  sendLog('info', `Bắt đầu | ${config.concurrency} luồng | delay ${config.delay/1000}s | ${totalLinks} links | ${totalPhones} SĐT`)
  sendProgress({ type: 'started', concurrency: config.concurrency })

  const results = await Promise.all(
    Array.from({ length: config.concurrency }, (_, i) => runWorker(i + 1, config))
  )

  const total     = results.reduce((s, r) => s + r.processed, 0)
  const succeeded = results.reduce((s, r) => s + r.succeeded, 0)

  isRunning = false
  sendLog('info', `Hoàn thành: ${total} link đã xử lý, ${succeeded} thành công`)
  sendProgress({ type: 'stopped', processed: total, succeeded })
}

// ── IPC Registration ──────────────────────────────────────────────────────────
function register(win) {
  mainWindow = win

  ipcMain.handle('gotit:run:start', async (_, config) => {
    if (isRunning) return { ok: false, reason: 'Đang chạy rồi' }
    const cfg = {
      concurrency:  Math.min(10, Math.max(1, config?.concurrency  ?? 1)),
      delay:        Math.max(500, (config?.delaySeconds ?? 2.5) * 1000),
    }
    runAutomation(cfg) // fire & forget
    return { ok: true }
  })

  ipcMain.handle('gotit:run:stop', () => {
    isRunning = false
    sendLog('warn', 'Đang dừng sau tác vụ hiện tại...')
    return { ok: true }
  })

  ipcMain.handle('gotit:run:status', () => ({ running: isRunning }))
}

module.exports = { register }
