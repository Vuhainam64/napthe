import { Minus, Square, X } from 'lucide-react'
import logoSrc from '@/assets/logo/logo.png'

/**
 * Titlebar — custom frameless window titlebar cho Electron.
 *
 * - Drag region ở giữa để kéo cửa sổ
 * - Nút minimize / maximize / close (giao tiếp qua window.electron)
 */
export default function Titlebar() {
  const isElectron = typeof window !== 'undefined' && !!window.electron

  const handleMinimize = () => isElectron && window.electron.window.minimize()
  const handleMaximize = () => isElectron && window.electron.window.maximize()
  const handleClose    = () => isElectron && window.electron.window.close()

  return (
    <div className="flex items-center h-10 bg-surface-1 border-b border-surface-border select-none shrink-0 titlebar-drag">
      {/* Logo + App name */}
      <div className="flex items-center gap-2 px-3 titlebar-no-drag w-[200px]">
        <img
          src={logoSrc}
          alt="Nạp thẻ logo"
          className="w-7 h-7 object-contain drop-shadow-sm"
          draggable={false}
        />
        <span className="text-sm font-bold text-white tracking-tight">Nạp thẻ</span>
      </div>

      {/* Drag area (flex-1) */}
      <div className="flex-1 h-full" />

      {/* Window controls */}
      <div className="flex items-center titlebar-no-drag">
        <button
          id="btn-minimize"
          onClick={handleMinimize}
          className="h-10 w-11 flex items-center justify-center
                     text-slate-500 hover:text-white hover:bg-surface-hover
                     transition-colors duration-150"
          title="Thu nhỏ"
        >
          <Minus size={14} />
        </button>
        <button
          id="btn-maximize"
          onClick={handleMaximize}
          className="h-10 w-11 flex items-center justify-center
                     text-slate-500 hover:text-white hover:bg-surface-hover
                     transition-colors duration-150"
          title="Phóng to"
        >
          <Square size={12} />
        </button>
        <button
          id="btn-close"
          onClick={handleClose}
          className="h-10 w-11 flex items-center justify-center
                     text-slate-500 hover:text-white hover:bg-red-600
                     transition-colors duration-150"
          title="Đóng"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
