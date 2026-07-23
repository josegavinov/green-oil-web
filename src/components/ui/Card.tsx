import type { ReactNode } from 'react'
import styles from './Card.module.css'

interface CardProps {
  children: ReactNode
  /** Aplica el padding interno directamente en la tarjeta. */
  padded?: boolean
  className?: string
}

export function Card({ children, padded, className }: CardProps) {
  return (
    <div
      className={[styles.card, padded ? styles.padded : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  )
}

interface CardHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
}

export function CardHeader({ title, subtitle, actions }: CardHeaderProps) {
  return (
    <div className={styles.header}>
      <div className={styles.headerText}>
        <h2 className={styles.title}>{title}</h2>
        {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  )
}

interface CardBodyProps {
  children: ReactNode
  /** Quita el padding, útil para tablas a sangre. */
  flush?: boolean
  className?: string
}

export function CardBody({ children, flush, className }: CardBodyProps) {
  return (
    <div
      className={[styles.body, flush ? styles.flush : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  )
}
