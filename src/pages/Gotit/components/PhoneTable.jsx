import { useState } from 'react'
import { Trash2, Smartphone, ChevronDown, CheckCircle, Zap, PauseCircle } from 'lucide-react'
import { getAllCarriers, getCarrierById } from '@utils/network'
import { phonesDB } from '@services/gotit.service'
import NumberInput from '@components/ui/NumberInput'

function CarrierBadge({ networkId }) {
  const c = getCarrierById(networkId)
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[11px] border font-medium ${c.bgClass}`}>
      {c.name}
    </span>
  )
}

function InlineCarrierSelect({ phone, onUpdated }) {
  const [open, setOpen] = useState(false)
  const carriers = getAllCarriers()

  async function handleSelect(carrier) {
    await phonesDB.updateNetwork({ id: phone.id, network_id: carrier.id, network_name: carrier.name })
    setOpen(false)
    onUpdated()
  }

  return (
    <div className="relative">
      <button
        id={`carrier-edit-${phone.id}`}
        className="flex items-center gap-1 hover:opacity-80 transition-opacity"
        onClick={() => setOpen(o => !o)}
        title="Đổi nhà mạng"
      >
        <CarrierBadge networkId={phone.network_id} />
        <ChevronDown size={9} className="text-slate-600" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-20 bg-surface-1 border border-surface-border rounded-lg shadow-xl overflow-hidden" style={{ minWidth: 130 }}>
            {carriers.map(c => (
              <button
                key={c.id}
                className="w-full text-left px-3 py-2 text-xs hover:bg-surface-2 transition-colors flex items-center gap-2"
                onClick={() => handleSelect(c)}
              >
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c.color }} />
                {c.name}
                {c.id === phone.network_id && <CheckCircle size={10} className="ml-auto text-brand-400" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function InlineAmountCell({ phone, onUpdated, disabled }) {
  const [editing, setEditing] = useState(false)
  const [val,     setVal]     = useState(phone.amount ?? 10000)

  async function commit(newVal) {
    const rounded = Math.max(10000, Math.round(newVal / 10000) * 10000)
    setVal(rounded)
    await phonesDB.updateAmount({ id: phone.id, amount: rounded })
    setEditing(false)
    onUpdated()
  }

  if (disabled || !editing) {
    return (
      <button
        id={`amount-edit-${phone.id}`}
        className={`text-xs tabular-nums transition-colors ${
          disabled ? 'text-slate-500 cursor-default' : 'text-slate-300 hover:text-white cursor-pointer'
        }`}
        onClick={() => !disabled && setEditing(true)}
        title={disabled ? undefined : 'Nhấn để sửa'}
      >
        {(phone.amount ?? 10000).toLocaleString('vi')}đ
      </button>
    )
  }

  return (
    <NumberInput
      value={val}
      onChange={setVal}
      min={10000}
      max={1000000}
      step={10000}
      suffix="đ"
      className="w-32"
      // Commit on +/- or blur (handled via parent wrapper)
    />
  )
}

/** Mini progress bar */
function ProgressBar({ redeemed, amount }) {
  if (!redeemed || redeemed <= 0) return null
  const pct = Math.min(100, Math.round((redeemed / amount) * 100))
  return (
    <div className="flex items-center gap-1.5 mt-0.5">
      <div className="flex-1 h-0.5 rounded-full bg-surface-border overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${pct}%`,
            background: pct === 100 ? '#4ade80' : '#6366f1',
          }}
        />
      </div>
      <span className="text-[10px] text-slate-600 tabular-nums">{pct}%</span>
    </div>
  )
}

/**
 * PhoneTable — displays phones with carrier, target amount, redeemed, and progress.
 * Columns: # | SĐT | Nhà mạng | Đã nạp | Mục tiêu | Trạng thái | ×
 */
export default function PhoneTable({ phones, onDelete, onRefresh, isRunning }) {
  if (phones.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center py-12">
        <div className="w-10 h-10 rounded-xl bg-surface-2 flex items-center justify-center mb-1">
          <Smartphone size={18} className="text-slate-600" />
        </div>
        <p className="text-sm text-slate-500">Chưa có số điện thoại nào</p>
        <p className="text-xs text-slate-600">Nhấn "Import SĐT" để thêm</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-surface-border scrollbar-track-transparent">
      <table className="w-full text-xs">
        <thead className="sticky top-0 z-10 bg-surface-1">
          <tr className="border-b border-surface-border text-slate-500 font-medium">
            <th className="text-left py-2 pl-3 pr-2 w-7">#</th>
            <th className="text-left py-2 px-2">SĐT</th>
            <th className="text-left py-2 px-2">Nhà mạng</th>
            <th className="text-right py-2 px-2 w-28">Đã nạp</th>
            <th className="text-right py-2 px-2 w-28">Mục tiêu</th>
            <th className="text-center py-2 px-2 w-20">Trạng thái</th>
            <th className="py-2 pr-3 w-7" />
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-border/50">
          {phones.map((phone, idx) => {
            const redeemed = phone.redeemed ?? 0
            const amount   = phone.amount   ?? 10000
            const remaining = Math.max(0, amount - redeemed)

            return (
              <tr
                key={phone.id}
                className={`group transition-colors hover:bg-surface-2/40 ${phone.done ? 'opacity-55' : ''}`}
              >
                <td className="pl-3 pr-2 py-2 text-slate-600">{idx + 1}</td>

                <td className="px-2 py-2 font-mono text-slate-200">{phone.phone}</td>

                <td className="px-2 py-2">
                  <InlineCarrierSelect phone={phone} onUpdated={onRefresh} />
                </td>

                {/* Đã nạp */}
                <td className="px-2 py-2 text-right">
                  {redeemed > 0 ? (
                    <div>
                      <span className="tabular-nums text-accent-green font-medium">
                        {redeemed.toLocaleString('vi')}đ
                      </span>
                      <ProgressBar redeemed={redeemed} amount={amount} />
                    </div>
                  ) : (
                    <span className="text-slate-700">—</span>
                  )}
                </td>

                {/* Mục tiêu */}
                <td className="px-2 py-2 text-right">
                  <InlineAmountCell
                    phone={phone}
                    onUpdated={onRefresh}
                    disabled={isRunning || phone.done}
                  />
                  {redeemed > 0 && !phone.done && (
                    <p className="text-[10px] text-slate-600 tabular-nums mt-0.5">
                      còn {remaining.toLocaleString('vi')}đ
                    </p>
                  )}
                </td>

                {/* Trạng thái */}
                <td className="px-2 py-2 text-center">
                  {phone.done ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border bg-green-900/30 text-green-400 border-green-600/40 whitespace-nowrap">
                      <CheckCircle size={10} /> Xong
                    </span>
                  ) : redeemed > 0 ? (
                    <span className={`inline-flex items-center gap-1 text-[11px] whitespace-nowrap ${
                      isRunning ? 'text-brand-400' : 'text-slate-500'
                    }`}>
                      {isRunning
                        ? <Zap size={10} fill="currentColor" />
                        : <PauseCircle size={10} />}
                      {isRunning ? 'Đang nạp' : 'Tạm dừng'}
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-600">Chờ</span>
                  )}
                </td>

                <td className="pr-3 py-2">
                  <button
                    id={`phone-delete-${phone.id}`}
                    className="opacity-0 group-hover:opacity-100 transition-opacity btn-ghost p-1 rounded text-slate-500 hover:text-red-400"
                    onClick={() => onDelete([phone.id])}
                    disabled={isRunning}
                    title="Xóa"
                  >
                    <Trash2 size={12} />
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
