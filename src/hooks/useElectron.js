/**
 * useElectron — hook để giao tiếp với Electron IPC một cách an toàn.
 *
 * Trả về { isElectron, electron } để component không bị crash khi chạy
 * trong browser (không có window.electron).
 *
 * @example
 * const { electron } = useElectron()
 * electron?.window.minimize()
 */
export function useElectron() {
  const isElectron = typeof window !== 'undefined' && !!window.electron
  return {
    isElectron,
    electron: isElectron ? window.electron : null,
  }
}
