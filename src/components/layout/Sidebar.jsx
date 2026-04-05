import { useState, useRef } from 'react'
import { NavLink }         from 'react-router-dom'
import { createPortal }    from 'react-dom'
import logoSrc   from '@assets/logo/logo.png'
import logoGotit from '@assets/logo/gotit.png'

/**
 * PRIMARY_NAV — danh sách các tab.
 * Thêm tab mới:
 *  1. Thêm object vào đây
 *  2. Thêm <Route> trong src/App.jsx
 *  3. Tạo page trong src/pages/<Name>/
 */
const PRIMARY_NAV = [
  {
    id:    'gotit',
    to:    '/gotit',
    label: 'Gotit',
    logo:  logoGotit,
    description: 'Nạp thẻ Gotit',
  },
  // { id: 'lavie', to: '/lavie', label: 'Lavie', icon: Droplets },
]

/** Tooltip rendered in <body> portal so it escapes overflow:hidden */
function Tooltip({ target, label }) {
  if (!target) return null
  const rect = target.getBoundingClientRect()
  const top  = rect.top + rect.height / 2
  const left = rect.right + 8

  return createPortal(
    <div
      className="pointer-events-none fixed z-[9999] flex items-center"
      style={{ top, left, transform: 'translateY(-50%)' }}
    >
      {/* Arrow */}
      <div
        className="w-0 h-0"
        style={{
          borderTop: '5px solid transparent',
          borderBottom: '5px solid transparent',
          borderRight: '5px solid #1e293b',
        }}
      />
      <span
        className="bg-surface-1 border border-surface-border text-slate-200 text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-xl whitespace-nowrap"
        style={{ background: '#0f172a' }}
      >
        {label}
      </span>
    </div>,
    document.body
  )
}

/** Single nav item with hover tooltip */
function NavItem({ id, to, label, logo, icon: Icon }) {
  const [hovered, setHovered] = useState(false)
  const ref = useRef(null)

  return (
    <>
      <NavLink
        ref={ref}
        to={to}
        id={`nav-${id}`}
        title={label}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={({ isActive }) => [
          'relative flex items-center justify-center w-10 h-10 rounded-xl mx-auto',
          'border transition-all duration-150',
          isActive
            ? 'bg-brand-600/20 border-brand-500/30 shadow-sm'
            : 'hover:bg-surface-2 border-transparent',
        ].join(' ')}
      >
        {({ isActive }) => (
          <>
            {/* Logo image or Lucide icon */}
            {logo ? (
              <img
                src={logo}
                alt={label}
                draggable={false}
                className={`w-6 h-6 object-contain select-none transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-60 group-hover:opacity-90'
                }`}
              />
            ) : Icon ? (
              <Icon size={18} className={isActive ? 'text-brand-400' : 'text-slate-500'} />
            ) : null}

            {/* Active indicator: thin bar on right edge */}
            {isActive && (
              <span className="absolute -right-px top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-brand-400" />
            )}
          </>
        )}
      </NavLink>

      {/* Tooltip portal */}
      {hovered && <Tooltip target={ref.current} label={label} />}
    </>
  )
}

export default function Sidebar() {
  return (
    <aside
      className="
        flex flex-col items-center w-[60px] shrink-0 h-full
        bg-surface-1 border-r border-surface-border
        py-3 overflow-visible z-20
      "
    >
      {/* App logo */}
      <div className="flex items-center justify-center w-10 h-10 mb-3 flex-shrink-0">
        <img
          src={logoSrc}
          alt="Nạp Thẻ"
          draggable={false}
          className="w-7 h-7 object-contain opacity-50 select-none"
        />
      </div>

      {/* Divider */}
      <div className="w-6 h-px bg-surface-border/60 mb-2 flex-shrink-0" />

      {/* Nav */}
      <nav className="flex flex-col gap-1 w-full px-1.5 flex-1">
        {PRIMARY_NAV.map(item => <NavItem key={item.id} {...item} />)}
      </nav>

      {/* Version */}
      <p className="text-[9px] text-slate-700 select-none mt-auto pb-0.5">v1.0</p>
    </aside>
  )
}
