import { useState, useEffect } from 'react'
import { X, Download, Trash2, FileText, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react'
import { exportService } from '@services/gotit.service'

// ── Config per type ──────────────────────────────────────────────────────────

const LINK_STATUSES = [
  { value: 'all',    label: 'Tất cả',      color: 'text-slate-300' },
  { value: 'unused', label: 'Chưa dùng',   color: 'text-slate-400' },
  { value: 'used',   label: 'Đã dùng',     color: 'text-green-400' },
  { value: 'error',  label: 'Lỗi',         color: 'text-red-400'   },
  { value: 'active', label: 'Đang nạp',    color: 'text-brand-400' },
]

const PHONE_STATUSES = [
  { value: 'all',     label: 'Tất cả',      color: 'text-slate-300' },
  { value: 'pending', label: 'Đang chờ',    color: 'text-slate-400' },
  { value: 'done',    label: 'Hoàn thành',  color: 'text-green-400' },
]

/**
 * ExportModal — shared export dialog for links and phones.
 *
 * Props:
 *   type        'links' | 'phones'
 *   onClose     () => void
 *   onExported  () => void  — called after export (+ optional delete)
 */
export default function ExportModal({ type, onClose, onExported }) {
  const isLinks   = type === 'links'
  const statuses  = isLinks ? LINK_STATUSES : PHONE_STATUSES

  const [status,       setStatus]      = useState('all')
  const [deleteAfter,  setDeleteAfter] = useState(false)
  const [formatOpt,    setFormatOpt]   = useState(false) // link: short? | phone: detail?
  const [count,        setCount]       = useState(null)
  const [loading,      setLoading]     = useState(false)
  const [result,       setResult]      = useState(null)  // { ok, count, filePath, reason }

  // Fetch count when status changes
  useEffect(() => {
    setCount(null)
    const fn = isLinks ? exportService.linksCount : exportService.phonesCount
    fn(status).then(r => setCount(r?.count ?? 0))
  }, [status, type])

  async function handleExport() {
    if (!count) return
    setLoading(true)
    setResult(null)
    try {
      const fn   = isLinks ? exportService.links : exportService.phones
      const opts = isLinks
        ? { status, formatShort: formatOpt, deleteAfter }
        : { status, formatDetail: formatOpt, deleteAfter }

      const res = await fn(opts)
      setResult(res)
      if (res?.ok && deleteAfter) onExported()
    } finally {
      setLoading(false)
    }
  }

  const title   = isLinks ? 'Xuất Links Gotit' : 'Xuất Số Điện Thoại'
  const canExport = count > 0 && !loading

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(4px)' }}>
      <div className="card w-full max-w-md flex flex-col gap-5 p-6 animate-fade-in">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-600/15 border border-brand-500/25 flex items-center justify-center">
              <Download size={15} className="text-brand-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">{title}</h2>
              <p className="text-xs text-slate-500">Xuất ra file .txt</p>
            </div>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
            <X size={16} />
          </button>
        </div>

        {/* Status filter */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-slate-400">Lọc theo trạng thái</label>
          <div className="flex flex-wrap gap-2">
            {statuses.map(s => (
              <button
                key={s.value}
                id={`export-status-${s.value}`}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  status === s.value
                    ? 'bg-brand-600/20 border-brand-500/40 text-brand-300 font-medium'
                    : 'border-surface-border text-slate-500 hover:border-slate-500 hover:text-slate-300'
                }`}
                onClick={() => setStatus(s.value)}
              >
                <span className={s.color}>{s.label}</span>
              </button>
            ))}
          </div>

          {/* Count preview */}
          <div className="flex items-center gap-2 mt-0.5">
            <FileText size={12} className="text-slate-600" />
            {count === null ? (
              <span className="text-xs text-slate-600">Đang đếm...</span>
            ) : (
              <span className="text-xs text-slate-400">
                Sẽ xuất <strong className="text-white">{count.toLocaleString('vi-VN')}</strong>{' '}
                {isLinks ? 'link' : 'số điện thoại'}
              </span>
            )}
          </div>
        </div>

        {/* Format option */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-slate-400">Định dạng xuất</label>
          <div className="flex gap-2">
            <button
              id="export-fmt-full"
              className={`flex-1 text-xs py-2 px-3 rounded-lg border transition-all text-left ${
                !formatOpt
                  ? 'bg-brand-600/15 border-brand-500/35 text-brand-300'
                  : 'border-surface-border text-slate-500 hover:border-slate-500'
              }`}
              onClick={() => setFormatOpt(false)}
            >
              {isLinks ? (
                <>
                  <p className="font-medium text-slate-200">Full URL</p>
                  <p className="text-[10px] text-slate-600 mt-0.5 font-mono">https://v.gotit.vn/PLmi9hBC</p>
                </>
              ) : (
                <>
                  <p className="font-medium text-slate-200">Chỉ số điện thoại</p>
                  <p className="text-[10px] text-slate-600 mt-0.5 font-mono">0988123456</p>
                </>
              )}
            </button>
            <button
              id="export-fmt-short"
              className={`flex-1 text-xs py-2 px-3 rounded-lg border transition-all text-left ${
                formatOpt
                  ? 'bg-brand-600/15 border-brand-500/35 text-brand-300'
                  : 'border-surface-border text-slate-500 hover:border-slate-500'
              }`}
              onClick={() => setFormatOpt(true)}
            >
              {isLinks ? (
                <>
                  <p className="font-medium text-slate-200">Short code</p>
                  <p className="text-[10px] text-slate-600 mt-0.5 font-mono">PLmi9hBC</p>
                </>
              ) : (
                <>
                  <p className="font-medium text-slate-200">Kèm số tiền đã nạp</p>
                  <p className="text-[10px] text-slate-600 mt-0.5 font-mono">0988123456|50000</p>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Delete after export toggle */}
        <button
          id="export-delete-toggle"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all ${
            deleteAfter
              ? 'bg-red-900/15 border-red-600/30'
              : 'border-surface-border hover:border-slate-500'
          }`}
          onClick={() => setDeleteAfter(d => !d)}
        >
          <div className={`w-8 h-4 rounded-full transition-colors relative flex-shrink-0 ${
            deleteAfter ? 'bg-red-500' : 'bg-surface-border'
          }`}>
            <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform ${
              deleteAfter ? 'translate-x-4' : 'translate-x-0.5'
            }`} />
          </div>
          <div className="text-left">
            <p className={`text-xs font-medium ${deleteAfter ? 'text-red-400' : 'text-slate-400'}`}>
              Xóa sau khi xuất
            </p>
            <div className="flex items-center gap-1 mt-0.5">
              {deleteAfter && <AlertTriangle size={10} className="text-yellow-500 flex-shrink-0" />}
              <p className="text-[10px] text-slate-600">
                {deleteAfter ? 'Dữ liệu sẽ bị xóa khỏi danh sách' : 'Giữ lại dữ liệu sau khi xuất'}
              </p>
            </div>
          </div>
          <Trash2 size={13} className={`ml-auto flex-shrink-0 ${deleteAfter ? 'text-red-400' : 'text-slate-600'}`} />
        </button>

        {/* Result */}
        {result && (
          <div className={`flex items-start gap-2 px-3 py-2.5 rounded-lg border text-xs ${
            result.ok
              ? 'bg-green-900/15 border-green-600/30 text-green-300'
              : 'bg-red-900/15 border-red-600/30 text-red-400'
          }`}>
            {result.ok
              ? <CheckCircle size={14} className="flex-shrink-0 mt-0.5" />
              : <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
            }
            <div>
              {result.ok
                ? <p>Đã xuất <strong>{result.count}</strong> dòng thành công!</p>
                : <p>Lỗi: {result.reason}</p>
              }
              {result.filePath && (
                <p className="text-[10px] text-slate-500 mt-0.5 font-mono truncate">{result.filePath}</p>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button id="export-cancel-btn" className="btn-secondary px-4" onClick={onClose}>
            {result?.ok ? 'Đóng' : 'Hủy'}
          </button>
          <button
            id="export-confirm-btn"
            className="btn-primary flex-1 flex items-center justify-center gap-2"
            onClick={handleExport}
            disabled={!canExport || result?.ok}
          >
            {loading
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Download size={14} />
            }
            {loading ? 'Đang xuất...' : `Xuất ${count != null ? `${count.toLocaleString('vi-VN')} ` : ''}${isLinks ? 'links' : 'SĐT'}`}
          </button>
        </div>
      </div>
    </div>
  )
}
