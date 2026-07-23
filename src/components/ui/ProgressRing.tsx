import styles from './ProgressRing.module.css'

interface ProgressRingProps {
  /** 0–100 */
  percent: number
  size?: number
  strokeWidth?: number
  label?: string
  /** Texto central. Por defecto, el porcentaje. */
  value?: string
  color?: string
}

export function ProgressRing({
  percent,
  size = 132,
  strokeWidth = 12,
  label,
  value,
  color,
}: ProgressRingProps) {
  const safePercent = Math.min(Math.max(percent, 0), 100)
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (safePercent / 100) * circumference

  return (
    <div
      className={styles.ring}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label ?? 'Progreso'}: ${Math.round(safePercent)}%`}
    >
      <svg className={styles.svg} width={size} height={size} aria-hidden>
        <circle
          className={styles.track}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
        />
        <circle
          className={styles.indicator}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={color ? { stroke: color } : undefined}
        />
      </svg>
      <div className={styles.center}>
        <span className={styles.value}>
          {value ?? `${Math.round(safePercent)}%`}
        </span>
        {label ? <span className={styles.label}>{label}</span> : null}
      </div>
    </div>
  )
}
