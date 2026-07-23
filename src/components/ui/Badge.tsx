import type { ReactNode } from 'react'
import styles from './Badge.module.css'

export type BadgeTone =
  | 'neutral'
  | 'success'
  | 'info'
  | 'warning'
  | 'danger'
  | 'brand'

interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  /** Muestra un punto de color a la izquierda. */
  dot?: boolean
  className?: string
}

export function Badge({
  children,
  tone = 'neutral',
  dot,
  className,
}: BadgeProps) {
  return (
    <span
      className={[styles.badge, styles[tone], className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      {dot ? <span className={styles.dot} aria-hidden /> : null}
      {children}
    </span>
  )
}
