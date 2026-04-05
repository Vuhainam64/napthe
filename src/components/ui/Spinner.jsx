import { Loader2 } from 'lucide-react'

/**
 * Spinner — loading indicator dùng chung.
 *
 * @param {string}  [size='md']    - 'sm' | 'md' | 'lg'
 * @param {string}  [className]    - class bổ sung
 * @param {string}  [label]        - text hiển thị bên cạnh
 */
const sizeMap = {
  sm: 14,
  md: 20,
  lg: 28,
}

export default function Spinner({ size = 'md', className = '', label }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Loader2
        size={sizeMap[size] ?? sizeMap.md}
        className="animate-spin text-brand-400"
      />
      {label && <span className="text-sm text-slate-400">{label}</span>}
    </span>
  )
}
