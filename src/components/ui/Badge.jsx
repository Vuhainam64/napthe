/**
 * Badge — status / label badge dùng chung.
 *
 * @param {'green'|'yellow'|'red'|'blue'|'purple'} [variant='blue']
 * @param {React.ReactNode}  children
 * @param {string}          [className]
 */
const variantMap = {
  green:  'badge-green',
  yellow: 'badge-yellow',
  red:    'badge-red',
  blue:   'badge-blue',
  purple: 'bg-accent-purple/15 text-accent-purple',
}

export default function Badge({ variant = 'blue', children, className = '' }) {
  return (
    <span className={`badge ${variantMap[variant] ?? variantMap.blue} ${className}`}>
      {children}
    </span>
  )
}
