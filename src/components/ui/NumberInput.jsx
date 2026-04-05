/**
 * src/components/ui/NumberInput.jsx
 *
 * Custom number input with +/- buttons and formatted display.
 * - Not focused: shows "10.000", "100.000" (Vietnamese locale, dot separator)
 * - Focused:     shows raw digits "10000" for easy editing
 * - Blur:        parses, clamps to [min, max], calls onChange
 *
 * Props:
 *   value       number
 *   onChange    fn(n)
 *   min         number  (default: -Infinity)
 *   max         number  (default: Infinity)
 *   step        number  (default: 1)
 *   suffix      string  (e.g. "đ", "s")
 *   className   string  — wrapper classes
 *   disabled    bool
 */

import { useState, useEffect } from 'react'

const FMT = new Intl.NumberFormat('vi-VN') // 10.000 · 1.000.000

export default function NumberInput({
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  suffix,
  className = '',
  disabled = false,
}) {
  const [focused, setFocused] = useState(false)
  const [rawStr,  setRawStr]  = useState(String(value))

  // Keep rawStr in sync when value changes externally (while not editing)
  useEffect(() => {
    if (!focused) setRawStr(String(value))
  }, [value, focused])

  function clamp(n) {
    return Math.min(max, Math.max(min, n))
  }

  function handleFocus(e) {
    setFocused(true)
    setRawStr(String(value))
    // Select all so user can just type the new number
    setTimeout(() => e.target.select(), 0)
  }

  function handleChange(e) {
    // Allow only digits (strip everything else while typing)
    setRawStr(e.target.value.replace(/[^\d]/g, ''))
  }

  function handleBlur() {
    const parsed = parseInt(rawStr, 10)
    const next   = !isNaN(parsed) ? clamp(parsed) : value
    setFocused(false)
    setRawStr(String(next))
    onChange(next)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') e.target.blur()
    if (e.key === 'ArrowUp')   { e.preventDefault(); onChange(clamp(value + step)) }
    if (e.key === 'ArrowDown') { e.preventDefault(); onChange(clamp(value - step)) }
  }

  function decrement() {
    if (disabled) return
    onChange(clamp(value - step))
  }

  function increment() {
    if (disabled) return
    onChange(clamp(value + step))
  }

  return (
    <div
      className={`flex items-center rounded-lg border border-surface-border bg-surface-2 overflow-hidden select-none transition-colors ${
        disabled     ? 'opacity-40 cursor-not-allowed' :
        focused      ? 'border-brand-500/50 ring-1 ring-brand-500/20' :
                       'hover:border-slate-500'
      } ${className}`}
    >
      {/* Decrement */}
      <button
        type="button"
        tabIndex={-1}
        onClick={decrement}
        disabled={disabled || value <= min}
        className={`flex-shrink-0 w-7 flex items-center justify-center text-base font-medium h-full py-1.5 transition-colors ${
          disabled || value <= min
            ? 'text-slate-700 cursor-not-allowed'
            : 'text-slate-400 hover:text-white hover:bg-surface-1 cursor-pointer'
        }`}
        aria-label="Giảm"
      >
        −
      </button>

      {/* Input — text type to avoid ugly spinners, inputMode=numeric for mobile */}
      <input
        type="text"
        inputMode="numeric"
        value={focused ? rawStr : FMT.format(value)}
        disabled={disabled}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        className={`flex-1 min-w-0 bg-transparent text-center text-xs text-white outline-none py-1.5 tabular-nums ${
          disabled ? 'cursor-not-allowed' : ''
        }`}
      />

      {/* Suffix */}
      {suffix && (
        <span className="text-xs text-slate-500 pr-1 flex-shrink-0">{suffix}</span>
      )}

      {/* Increment */}
      <button
        type="button"
        tabIndex={-1}
        onClick={increment}
        disabled={disabled || value >= max}
        className={`flex-shrink-0 w-7 flex items-center justify-center text-base font-medium h-full py-1.5 transition-colors ${
          disabled || value >= max
            ? 'text-slate-700 cursor-not-allowed'
            : 'text-slate-400 hover:text-white hover:bg-surface-1 cursor-pointer'
        }`}
        aria-label="Tăng"
      >
        +
      </button>
    </div>
  )
}
