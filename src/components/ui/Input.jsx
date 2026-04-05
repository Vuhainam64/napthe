import { forwardRef } from 'react'

/**
 * Input — input field tiêu chuẩn.
 *
 * @param {string}  [label]      - Label hiển thị phía trên
 * @param {string}  [error]      - Thông báo lỗi
 * @param {string}  [hint]       - Gợi ý nhỏ phía dưới
 * @param {React.ReactNode} [prefix]  - Icon/Text phía trước
 * @param {React.ReactNode} [suffix]  - Icon/Text phía sau
 */
const Input = forwardRef(function Input(
  { label, error, hint, prefix, suffix, className = '', id, ...props },
  ref
) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-medium text-slate-400"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {prefix && (
          <div className="absolute left-3 text-slate-500 flex items-center pointer-events-none">
            {prefix}
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          className={[
            'input',
            prefix  ? 'pl-9'  : '',
            suffix  ? 'pr-9'  : '',
            error   ? 'border-accent-red focus:border-accent-red focus:ring-accent-red/20' : '',
            className,
          ].join(' ')}
          {...props}
        />

        {suffix && (
          <div className="absolute right-3 text-slate-500 flex items-center pointer-events-none">
            {suffix}
          </div>
        )}
      </div>

      {error && <p className="text-xs text-accent-red">{error}</p>}
      {!error && hint && <p className="text-xs text-slate-600">{hint}</p>}
    </div>
  )
})

export default Input
