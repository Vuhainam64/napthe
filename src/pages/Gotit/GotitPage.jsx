import { useState, useEffect, useRef, useCallback } from 'react'
import { Gift, Upload, Smartphone, Play, Square, Trash2, Link2, Settings2, Download } from 'lucide-react'
import { useElectron }   from '@hooks/useElectron'
import { linksDB, phonesDB, getStats, automation } from '@services/gotit.service'
import LinkImportModal   from './components/LinkImportModal'
import LinkTable         from './components/LinkTable'
import PhoneImportModal  from './components/PhoneImportModal'
import PhoneTable        from './components/PhoneTable'
import ExportModal       from './components/ExportModal'
import NumberInput       from '@components/ui/NumberInput'

// ── Log helpers ───────────────────────────────────────────────────────────────
const LOG_STYLE  = { info: 'text-slate-400', success: 'text-green-400', warn: 'text-yellow-400', error: 'text-red-400' }
const LOG_PREFIX = { info: '›', success: '✓', warn: '!', error: '✕' }

function StatCard({ label, value, color = 'text-white' }) {
  return (
    <div className="flex flex-col items-center px-3 py-1.5 rounded-lg bg-surface-2 border border-surface-border/50 min-w-[56px]">
      <span className={`font-bold leading-tight text-base ${color}`}>{value}</span>
      <span className="text-[10px] text-slate-500 mt-0.5 whitespace-nowrap">{label}</span>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function GotitPage() {
  const { electron }    = useElectron()
  const [links,         setLinks]        = useState([])
  const [phones,        setPhones]       = useState([])
  const [stats,         setStats]        = useState(null)
  const [logs,          setLogs]         = useState([])
  const [isRunning,     setIsRunning]    = useState(false)

  // Modals
  const [showLinkMdl,   setShowLinkMdl]  = useState(false)
  const [showPhoneMdl,  setShowPhoneMdl] = useState(false)
  const [showExport,    setShowExport]   = useState(null)  // null | 'links' | 'phones'

  // Config
  const [concurrency,  setConcurrency]  = useState(1)
  const [delaySeconds, setDelaySeconds] = useState(3)

  const logEndRef = useRef(null)

  // ── Data loading ─────────────────────────────────────────────────────────
  const loadLinks  = useCallback(async () => setLinks(await linksDB.getAll()),   [])
  const loadPhones = useCallback(async () => setPhones(await phonesDB.getAll()), [])
  const loadStats  = useCallback(async () => setStats(await getStats()),          [])
  async function loadAll() { await Promise.all([loadLinks(), loadPhones(), loadStats()]) }
  useEffect(() => { loadAll() }, [])

  // ── Real-time events ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!electron) return
    const offLog = electron.on('gotit:log', entry =>
      setLogs(prev => [...prev.slice(-299), entry])
    )
    const offProgress = electron.on('gotit:progress', async data => {
      if (data.type === 'started') setIsRunning(true)
      if (data.type === 'stopped') { setIsRunning(false); await loadAll() }
      if (['success', 'error', 'link_already_used'].includes(data.type))
        await Promise.all([loadLinks(), loadPhones(), loadStats()])
    })
    return () => { offLog?.(); offProgress?.() }
  }, [electron])

  useEffect(() => { logEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [logs])

  // ── Actions ──────────────────────────────────────────────────────────────
  const handleImportLinks  = async (parsed) => { await linksDB.add(parsed);  await Promise.all([loadLinks(), loadStats()]) }
  const handleImportPhones = async (items)  => { await phonesDB.add(items);  await Promise.all([loadPhones(), loadStats()]) }
  const handleStart = async () => {
    const result = await automation.start({ concurrency, delaySeconds })
    if (result?.ok) setIsRunning(true)
  }
  const handleStop = () => automation.stop()

  const linkStats  = stats?.links  ?? { total: 0, unused: 0, used: 0, active: 0, error: 0 }
  const phoneStats = stats?.phones ?? { total: 0, pending: 0, done: 0 }
  const canStart   = !isRunning && linkStats.unused > 0 && phoneStats.pending > 0

  return (
    <div className="flex flex-col h-full animate-fade-in">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-surface-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-600/20 rounded-xl flex items-center justify-center border border-brand-500/30">
            <Gift size={18} className="text-brand-400" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white leading-tight">Gotit</h1>
            <p className="text-xs text-slate-500">Nạp tiền điện thoại tự động</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <StatCard label="Links"     value={linkStats.total} />
          <StatCard label="Chưa dùng" value={linkStats.unused} />
          <StatCard label="Đã dùng"   value={linkStats.used}    color="text-green-400" />
          {linkStats.error > 0 && <StatCard label="Lỗi" value={linkStats.error} color="text-red-400" />}
          <div className="w-px h-7 bg-surface-border mx-1" />
          <StatCard label="SĐT"        value={phoneStats.total} />
          <StatCard label="Hoàn thành" value={phoneStats.done}  color="text-green-400" />
          {phoneStats.pending > 0 && <StatCard label="Chờ" value={phoneStats.pending} color="text-slate-400" />}
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden min-h-0">

        {/* Left: Links */}
        <div className="flex flex-col border-r border-surface-border" style={{ width: '42%' }}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-border/50 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Link2 size={13} className="text-brand-400" />
              <span className="text-sm font-semibold text-slate-200">Links</span>
              <span className="text-xs text-slate-600">({links.length})</span>
            </div>
            <div className="flex items-center gap-1.5">
              {/* Export links */}
              <button
                id="link-export-btn"
                className="btn-ghost text-xs px-2 py-1 rounded flex items-center gap-1 text-slate-500 hover:text-brand-400"
                onClick={() => setShowExport('links')}
                title="Xuất links"
              >
                <Download size={11} /> Xuất
              </button>
              {links.some(l => l.status === 'unused') && (
                <button
                  className="btn-ghost text-xs px-2 py-1 rounded flex items-center gap-1 text-slate-500 hover:text-red-400"
                  onClick={() => linksDB.clearUnused().then(loadAll)}
                  disabled={isRunning}
                >
                  <Trash2 size={11} /> Xóa chưa dùng
                </button>
              )}
              <button
                id="link-import-btn"
                className="btn-primary text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5"
                onClick={() => setShowLinkMdl(true)}
                disabled={isRunning}
              >
                <Upload size={12} /> Import
              </button>
            </div>
          </div>
          <LinkTable
            links={links}
            onDelete={ids => linksDB.delete(ids).then(loadAll)}
            isRunning={isRunning}
          />
        </div>

        {/* Right: Phones + Log */}
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">

          {/* Phones panel */}
          <div className="flex flex-col border-b border-surface-border" style={{ height: '52%' }}>
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-border/50 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Smartphone size={13} className="text-accent-green" />
                <span className="text-sm font-semibold text-slate-200">Số điện thoại</span>
                <span className="text-xs text-slate-600">({phones.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                {/* Export phones */}
                <button
                  id="phone-export-btn"
                  className="btn-ghost text-xs px-2 py-1 rounded flex items-center gap-1 text-slate-500 hover:text-accent-green"
                  onClick={() => setShowExport('phones')}
                  title="Xuất SĐT"
                >
                  <Download size={11} /> Xuất
                </button>
                {phones.some(p => !p.done) && (
                  <button
                    className="btn-ghost text-xs px-2 py-1 rounded flex items-center gap-1 text-slate-500 hover:text-red-400"
                    onClick={() => phonesDB.clearPending().then(loadAll)}
                    disabled={isRunning}
                  >
                    <Trash2 size={11} /> Xóa chờ
                  </button>
                )}
                <button
                  id="phone-import-btn"
                  className="text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border transition-colors"
                  style={{ background: 'rgba(34,197,94,0.08)', borderColor: 'rgba(34,197,94,0.25)', color: '#4ade80' }}
                  onClick={() => setShowPhoneMdl(true)}
                  disabled={isRunning}
                >
                  <Upload size={12} /> Import
                </button>
              </div>
            </div>
            <PhoneTable
              phones={phones}
              onDelete={ids => phonesDB.delete(ids).then(loadAll)}
              onRefresh={loadPhones}
              isRunning={isRunning}
            />
          </div>

          {/* Control + Log */}
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">

            {/* ── Config + Control bar ─────────────────────────────────── */}
            <div className="flex items-center gap-3 px-4 py-2.5 border-b border-surface-border/50 flex-shrink-0 bg-surface/40">
              {!isRunning ? (
                <button
                  id="start-btn"
                  className="btn-primary px-4 py-1.5 rounded-lg flex items-center gap-2 font-semibold text-xs"
                  onClick={handleStart}
                  disabled={!canStart}
                  title={!canStart ? 'Cần link chưa dùng và SĐT đang chờ' : undefined}
                >
                  <Play size={13} fill="currentColor" />
                  Bắt đầu nạp
                </button>
              ) : (
                <button
                  id="stop-btn"
                  className="btn-danger px-4 py-1.5 rounded-lg flex items-center gap-2 font-semibold text-xs"
                  onClick={handleStop}
                >
                  <Square size={13} fill="currentColor" />
                  Dừng lại
                </button>
              )}

              {isRunning && (
                <div className="flex items-center gap-1.5 text-xs text-brand-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                  {concurrency} luồng đang chạy...
                </div>
              )}

              <div className="flex items-center gap-3 ml-auto">
                <Settings2 size={12} className="text-slate-600 flex-shrink-0" />
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500 whitespace-nowrap">Luồng:</span>
                  <NumberInput value={concurrency} onChange={setConcurrency} min={1} max={10} step={1} className="w-24" disabled={isRunning} />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500 whitespace-nowrap">Delay:</span>
                  <NumberInput value={delaySeconds} onChange={setDelaySeconds} min={1} max={60} step={1} suffix="s" className="w-28" disabled={isRunning} />
                </div>
                <button id="clear-log-btn" className="text-xs text-slate-600 hover:text-slate-400 transition-colors" onClick={() => setLogs([])}>
                  Xoá log
                </button>
              </div>
            </div>

            {/* Terminal */}
            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-surface-border scrollbar-track-transparent bg-surface/20 font-mono text-xs p-3 space-y-0.5 min-h-0">
              {logs.length === 0 && <p className="text-slate-700 pt-4 text-center select-none">— Log trống —</p>}
              {logs.map((log, i) => (
                <div key={i} className={`flex gap-2 leading-5 ${LOG_STYLE[log.type] || LOG_STYLE.info}`}>
                  <span className="text-slate-700 flex-shrink-0 w-16 truncate">
                    {new Date(log.time).toLocaleTimeString('vi', { hour12: false })}
                  </span>
                  <span className="flex-shrink-0 font-bold">{LOG_PREFIX[log.type] || '›'}</span>
                  <span className="break-all">{log.message}</span>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>
        </div>
      </div>

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      {showLinkMdl  && <LinkImportModal  onClose={() => setShowLinkMdl(false)}  onImport={handleImportLinks} />}
      {showPhoneMdl && <PhoneImportModal onClose={() => setShowPhoneMdl(false)} onImport={handleImportPhones} />}
      {showExport   && (
        <ExportModal
          type={showExport}
          onClose={() => setShowExport(null)}
          onExported={loadAll}
        />
      )}
    </div>
  )
}
