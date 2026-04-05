import { Trash2, ExternalLink } from 'lucide-react'

const STATUS_CONFIG = {
  unused:  { label: 'Chưa dùng', cls: 'bg-slate-700/60 text-slate-300 border-slate-600/50', dot: 'bg-slate-400' },
  active:  { label: 'Đang nạp',  cls: 'bg-brand-600/20 text-brand-300 border-brand-500/50', dot: 'bg-brand-400 animate-pulse' },
  used:    { label: 'Đã dùng',   cls: 'bg-green-900/30 text-green-400 border-green-600/40', dot: 'bg-green-400' },
  error:   { label: 'Lỗi',       cls: 'bg-red-900/30   text-red-400   border-red-600/40',   dot: 'bg-red-400' },
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.unused
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs border font-medium ${cfg.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}

/**
 * LinkTable — displays imported Gotit links with status and actions.
 */
export default function LinkTable({ links, onDelete, isRunning }) {
  if (links.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center py-12">
        <div className="w-10 h-10 rounded-xl bg-surface-2 flex items-center justify-center mb-1">
          <ExternalLink size={18} className="text-slate-600" />
        </div>
        <p className="text-sm text-slate-500">Chưa có link nào</p>
        <p className="text-xs text-slate-600">Nhấn "Import Links" để thêm</p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-surface-border scrollbar-track-transparent">
      <table className="w-full text-xs">
        <thead className="sticky top-0 z-10 bg-surface-1">
          <tr className="border-b border-surface-border text-slate-500 font-medium">
            <th className="text-left py-2 pl-3 pr-2 w-8">#</th>
            <th className="text-left py-2 px-2">Short code</th>
            <th className="text-right py-2 px-2">Giá trị</th>
            <th className="text-left py-2 px-2">Trạng thái</th>
            <th className="text-left py-2 px-2 truncate max-w-[80px]">SĐT đã nạp</th>
            <th className="py-2 pr-3 w-8" />
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-border/50">
          {links.map((link, idx) => (
            <tr
              key={link.id}
              className={`group transition-colors hover:bg-surface-2/50 ${link.status === 'active' ? 'bg-brand-600/5' : ''}`}
            >
              <td className="pl-3 pr-2 py-2.5 text-slate-600">{idx + 1}</td>
              <td className="px-2 py-2.5">
                <span className="font-mono text-slate-300">{link.short_code}</span>
              </td>
              <td className="px-2 py-2.5 text-right">
                {link.value
                  ? <span className="text-accent-green font-medium">{link.value.toLocaleString('vi')}đ</span>
                  : <span className="text-slate-600">—</span>
                }
              </td>
              <td className="px-2 py-2.5">
                <StatusBadge status={link.status} />
              </td>
              <td className="px-2 py-2.5 max-w-[80px] truncate text-slate-500">
                {link.phone || (link.error_msg
                  ? <span className="text-red-400 truncate block" title={link.error_msg}>{link.error_msg}</span>
                  : '—'
                )}
              </td>
              <td className="pr-3 py-2.5">
                <button
                  id={`link-delete-${link.id}`}
                  className="opacity-0 group-hover:opacity-100 transition-opacity btn-ghost p-1 rounded text-slate-500 hover:text-red-400"
                  onClick={() => onDelete([link.id])}
                  disabled={isRunning && link.status === 'active'}
                  title="Xóa"
                >
                  <Trash2 size={13} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
