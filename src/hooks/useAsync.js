import { useState, useCallback } from 'react'

/**
 * useAsync — quản lý trạng thái của một async operation.
 *
 * @param {Function} asyncFn - async function cần thực thi
 *
 * @example
 * const { execute, loading, error, data } = useAsync(napTheService.nap)
 * await execute({ maThe: '123', menhGia: 50000 })
 */
export function useAsync(asyncFn) {
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)
  const [data,    setData]    = useState(null)

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      const result = await asyncFn(...args)
      setData(result)
      return result
    } catch (err) {
      setError(err?.message ?? 'Có lỗi xảy ra')
      throw err
    } finally {
      setLoading(false)
    }
  }, [asyncFn])

  const reset = useCallback(() => {
    setLoading(false)
    setError(null)
    setData(null)
  }, [])

  return { execute, loading, error, data, reset }
}
