import { forwardRef } from 'react'

/**
 * Button — wrapper tiêu chuẩn cho các nút bấm.
 *
 * @param {'primary'|'secondary'|'danger'|'ghost'} [variant='primary']
 * @param {boolean}         [loading]   - hiển thị spinner + disable
 * @param {boolean}         [disabled]
 * @param {React.ReactNode} children
 * @param {string}          [className]
 */
import Spinner from './Spinner'

const variantMap = {
  primary:   'btn-primary',
  secondary: 'btn-secondary',
  danger:    'btn-danger',
  ghost:     'btn-ghost',
}

const Button = forwardRef(function Button(
  { variant = 'primary', loading = false, disabled = false, children, className = '', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`${variantMap[variant] ?? variantMap.primary} ${className}`}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : children}
    </button>
  )
})

export default Button
