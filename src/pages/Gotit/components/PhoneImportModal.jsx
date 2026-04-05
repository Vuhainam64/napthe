import { useState } from 'react'
import { X, Smartphone, Upload, ChevronDown, CheckCircle, AlertCircle } from 'lucide-react'
import { detectCarrier, normalizePhone, getAllCarriers, UNKNOWN_CARRIER } from '@utils/network'
import NumberInput from '@components/ui/NumberInput'

const DEFAULT_AMOUNT = 10000

function CarrierSelect({ value, onChange }) {
  const carriers = getAllCarriers()
  return (
    <div className="relative inline-block">
      <select
        className="input text-xs py-0.5 pl-2 pr-5 rounded appearance-none cursor-pointer"
        style={{ minWidth: 108 }}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      >
        <option value={0}>Không rõ</option>
        {carriers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
    </div>
  )
}

function parseLine(raw) {
  const parts   = raw.trim().split('|')
  const phone   = normalizePhone(parts[0].trim())
  const rawAmt  = parts[1] ? parseInt(parts[1].replace(/\D/g, ''), 10) : NaN
  const rawRounded = (!isNaN(rawAmt) && rawAmt >= 10000)
    ? Math.round(rawAmt / 10000) * 10000
    : DEFAULT_AMOUNT
  const amount  = rawRounded
  const carrier = detectCarrier(phone) || UNKNOWN_CARRIER
  const valid   = /^0[0-9]{9}$/.test(phone)
  return { raw, phone, carrier, network_id: carrier.id, amount, valid }
}

export default function PhoneImportModal({ onClose, onImport }) {
  const [text,         setText]        = useState('')
  const [globalAmount, setGlobalAmount]= useState(DEFAULT_AMOUNT)
  const [preview,      setPreview]     = useState(null)
  const [loading,      setLoading]     = useState(false)

  function handleParse() {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean)
    const items = lines.map(raw => {
      const item = parseLine(raw)
      if (!raw.includes('|')) item.amount = globalAmount
      return item
    })
    setPreview(items)
  }

  function applyGlobalAmount(val) {
    const rounded = Math.max(10000, Math.round(val / 10000) * 10000)
    setGlobalAmount(rounded)
    if (preview) setPreview(prev => prev.map(it => ({ ...it, amount: rounded })))
  }

  function handleCarrierChange(idx, networkId) {
    const carrier = getAllCarriers().find(c => c.id === networkId) || UNKNOWN_CARRIER
    setPreview(prev => prev.map((it, i) => i === idx ? { ...it, carrier, network_id: networkId } : it))
  }

  function handleAmountChange(idx, amount) {
    const rounded = Math.max(10000, Math.round(amount / 10000) * 10000)
    setPreview(prev => prev.map((it, i) => i === idx ? { ...it, amount: rounded } : it))
  }

  async function handleImport() {
    const valid = preview.filter(p => p.valid && p.network_id > 0)
    if (!valid.length) return
    setLoading(true)
    try {
      await onImport(valid.map(p => ({
        phone:        p.phone,
        network_id:   p.network_id,
        network_name: p.carrier.name,
        amount:       p.amount,
      })))
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const validCount   = preview?.filter(p => p.valid && p.network_id > 0).length ?? 0
  const invalidCount = preview?.filter(p => !p.valid || p.network_id === 0).length ?? 0
  const totalAmount  = preview?.filter(p => p.valid).reduce((s, p) => s + p.amount, 0) ?? 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(4px)' }}>
      <div className="card w-full max-w-2xl flex flex-col gap-4 p-6 animate-fade-in" style={{ maxHeight: '88vh' }}>

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-accent-green/10 rounded-lg flex items-center justify-center border border-accent-green/20">
              <Smartphone size={15} className="text-accent-green" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Import Số Điện Thoại</h2>
              <p className="text-xs text-slate-500">
                Định dạng: <code className="text-slate-400 bg-surface-2 px-1 rounded">0988123456</code>
                {' '}hoặc{' '}
                <code className="text-slate-400 bg-surface-2 px-1 rounded">0988123456|50000</code>
              </p>
            </div>
          </div>
          <button id="phone-modal-close" onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
            <X size={16} />
          </button>
        </div>

        {/* Global amount bar */}
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-surface-2 border border-surface-border/60">
          <span className="text-xs text-slate-400 flex-shrink-0">Mặc định mỗi số:</span>
          <NumberInput
            value={globalAmount}
            onChange={applyGlobalAmount}
            min={10000}
            max={1000000}
            step={10000}
            suffix="đ"
            className="w-36"
          />
          {/* Quick presets */}
          <div className="flex gap-1 ml-auto flex-wrap">
            {[10000, 20000, 50000, 100000, 200000].map(v => (
              <button
                key={v}
                className={`text-[11px] px-2 py-1 rounded border transition-colors ${
                  globalAmount === v
                    ? 'bg-brand-600/20 border-brand-500/40 text-brand-300'
                    : 'border-surface-border text-slate-500 hover:text-slate-300 hover:border-slate-500'
                }`}
                onClick={() => applyGlobalAmount(v)}
              >
                {v >= 1000 ? `${v / 1000}k` : v}
              </button>
            ))}
          </div>
        </div>

        {/* Textarea */}
        {!preview && (
          <textarea
            id="phone-import-textarea"
            className="input font-mono text-xs resize-none"
            style={{ minHeight: 160 }}
            placeholder={"0988123456          ← nạp 10,000đ (mặc định)\n0901234567|50000    ← nạp 50,000đ\n0832578733|100000   ← nạp 100,000đ"}
            value={text}
            onChange={e => setText(e.target.value)}
            spellCheck={false}
          />
        )}

        {/* Preview */}
        {preview && (
          <div className="flex flex-col gap-2 flex-1 min-h-0">
            <div className="flex items-center gap-4 text-xs flex-shrink-0">
              <span className="flex items-center gap-1.5 text-accent-green">
                <CheckCircle size={12} /> <strong>{validCount}</strong> sẵn sàng
              </span>
              {invalidCount > 0 && (
                <span className="flex items-center gap-1.5 text-accent-yellow">
                  <AlertCircle size={12} /> <strong>{invalidCount}</strong> bỏ qua
                </span>
              )}
              <span className="ml-auto text-slate-500 text-[11px]">
                Tổng cần nạp: <strong className="text-slate-300">{totalAmount.toLocaleString('vi')}đ</strong>
              </span>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-surface-border scrollbar-track-transparent rounded-lg border border-surface-border min-h-0">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-surface-1 border-b border-surface-border">
                  <tr className="text-slate-500 font-medium">
                    <th className="text-left py-2 pl-3 pr-2 w-8">#</th>
                    <th className="text-left py-2 px-2">SĐT</th>
                    <th className="text-left py-2 px-2">Nhà mạng</th>
                    <th className="text-right py-2 px-3">Số tiền nạp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-border/50">
                  {preview.map((item, idx) => (
                    <tr key={idx} className={!item.valid ? 'opacity-40' : ''}>
                      <td className="pl-3 pr-2 py-2 text-slate-600">{idx + 1}</td>
                      <td className="px-2 py-2 font-mono text-slate-200">
                        {item.phone}
                        {!item.valid && <span className="ml-2 text-red-400 text-[10px]">không hợp lệ</span>}
                      </td>
                      <td className="px-2 py-2">
                        {item.valid
                          ? <CarrierSelect value={item.network_id} onChange={id => handleCarrierChange(idx, id)} />
                          : <span className="text-slate-600">—</span>
                        }
                      </td>
                      <td className="px-3 py-1.5">
                        {item.valid ? (
                          <NumberInput
                            value={item.amount}
                            onChange={v => handleAmountChange(idx, v)}
                            min={10000}
                            max={1000000}
                            step={10000}
                            suffix="đ"
                            className="ml-auto w-36"
                          />
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1 flex-shrink-0">
          {!preview ? (
            <button
              id="phone-import-parse-btn"
              className="btn-primary flex-1 flex items-center justify-center gap-2"
              onClick={handleParse}
              disabled={!text.trim()}
            >
              <CheckCircle size={14} />
              Xem trước ({text.split('\n').filter(l => l.trim()).length} dòng)
            </button>
          ) : (
            <>
              <button id="phone-import-back-btn" className="btn-secondary px-4" onClick={() => setPreview(null)}>
                Sửa
              </button>
              <button
                id="phone-import-confirm-btn"
                className="btn-primary flex-1 flex items-center justify-center gap-2"
                onClick={handleImport}
                disabled={validCount === 0 || loading}
              >
                {loading
                  ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <Upload size={14} />
                }
                Import {validCount} số
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
