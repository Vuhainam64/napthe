import { Outlet } from 'react-router-dom'
import Titlebar from './Titlebar'
import Sidebar from './Sidebar'

/**
 * MainLayout — shell chính của ứng dụng.
 *
 * ┌─────────────────────────────────────────┐
 * │              Titlebar (custom)          │
 * ├──────────┬──────────────────────────────│
 * │          │                              │
 * │ Sidebar  │   <Outlet> (Page content)    │
 * │          │                              │
 * └──────────┴──────────────────────────────┘
 */
export default function MainLayout() {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-surface">
      {/* Custom Electron titlebar */}
      <Titlebar />

      {/* Body: sidebar + content */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        {/* Main content area */}
        <main className="flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
