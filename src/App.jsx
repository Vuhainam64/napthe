import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from '@components/layout/MainLayout'
import GotitPage from '@pages/Gotit/GotitPage'
import NotFoundPage from '@pages/NotFoundPage'

/**
 * Root App component.
 *
 * Route structure:
 *   /           → redirect → /gotit
 *   /gotit      → GotitPage  (Tab 1 - nạp thẻ Gotit)
 *
 * Thêm tab mới: thêm <Route> ở đây và item vào NAV_ITEMS trong Sidebar.jsx
 */
export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Default redirect */}
        <Route index element={<Navigate to="/gotit" replace />} />

        {/* ── Tab 1: Gotit ─────────────────────────────── */}
        <Route path="gotit" element={<GotitPage />} />

        {/* ── 404 ──────────────────────────────────────── */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
