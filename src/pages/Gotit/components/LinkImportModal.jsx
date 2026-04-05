import { useState, useRef } from 'react'
import { X, Link2, Upload, CheckCircle, AlertCircle } from 'lucide-react'
import { parseGotitLinks } from '@services/gotit.service'

/**
 * Modal for importing Gotit voucher links.
 * Accepts paste of multiple links (one per line).
 */
export default function LinkImportModal({ onClose, onImport }) {
  const [text,     setText]    = useState('')
  const [preview,  setPreview] = useState(null) // null | { valid, invalid }
  const [loading,  setLoading] = useState(false)
  const textareaRef = useRef()

  function handleParse() {
    const parsed  = parseGotitLinks(text)
    const lines   = text.split('\n').map(l => l.trim()).filter(Boolean)
    const invalid = lines.filter(l => !parseGotitLinks(l).length)
    setPreview({ valid: parsed, invalid })
  }

  async function handleImport() {
    if (!preview?.valid?.length) return
    setLoading(true)
    try {
      await onImport(preview.valid)
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const hasText = text.trim().length > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      <div className="card w-full max-w-lg flex flex-col gap-4 p-6 animate-fade-in" style={{ maxHeight: '80vh' }}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-600/20 rounded-lg flex items-center justify-center border border-brand-500/30">
              <Link2 size={15} className="text-brand-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Import Links Gotit</h2>
              <p className="text-xs text-slate-500">Dán mỗi link một dòng</p>
            </div>
          </div>
          <button id="link-modal-close" onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
            <X size={16} />
          </button>
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          id="link-import-textarea"
          className="input font-mono text-xs resize-none flex-1"
          style={{ minHeight: 180 }}
          placeholder={`https://v.gotit.vn/PLmi9hBC\nhttps://v.gotit.vn/3NgRDyis\n...`}
          value={text}
          onChange={e => { setText(e.target.value); setPreview(null) }}
          spellCheck={false}
        />

        {/* Preview */}
        {preview && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-accent-green">
                <CheckCircle size={13} />
                <strong>{preview.valid.length}</strong> link hợp lệ
              </span>
              {preview.invalid.length > 0 && (
                <span className="flex items-center gap-1.5 text-accent-yellow">
                  <AlertCircle size={13} />
                  <strong>{preview.invalid.length}</strong> không hợp lệ (sẽ bỏ qua)
                </span>
              )}
            </div>
            {preview.valid.length > 0 && (
              <div className="rounded-lg border border-surface-border bg-surface/50 p-2 max-h-28 overflow-y-auto scrollbar-thin scrollbar-thumb-surface-border scrollbar-track-transparent">
                {preview.valid.map((l, i) => (
                  <div key={i} className="text-xs font-mono text-slate-400 py-0.5 truncate">
                    <span className="text-brand-400">{l.short_code}</span>
                    <span className="text-slate-600"> — {l.link}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          {!preview ? (
            <button
              id="link-import-parse-btn"
              className="btn-primary flex-1 flex items-center justify-center gap-2"
              onClick={handleParse}
              disabled={!hasText}
            >
              <CheckCircle size={14} />
              Kiểm tra ({text.split('\n').filter(l => l.trim()).length} dòng)
            </button>
          ) : (
            <>
              <button id="link-import-back-btn" className="btn-secondary px-4" onClick={() => setPreview(null)}>
                Sửa
              </button>
              <button
                id="link-import-confirm-btn"
                className="btn-primary flex-1 flex items-center justify-center gap-2"
                onClick={handleImport}
                disabled={!preview.valid.length || loading}
              >
                {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Upload size={14} />}
                Import {preview.valid.length} links
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
