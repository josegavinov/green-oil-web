import type { LucideIcon } from 'lucide-react'
import styles from './StatCard.module.css'

export type StatTone = 'green' | 'blue' | 'amber' | 'violet' | 'teal' | 'rose'

interface StatCardProps {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
  tone?: StatTone
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'green',
}: StatCardProps) {
  return (
    <article className={`${styles.stat} ${styles[tone]}`}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        <span className={styles.icon}>
          <Icon size={20} strokeWidth={2} aria-hidden />
        </span>
      </div>
      <p className={styles.value}>{value}</p>
      {hint ? <p className={styles.hint}>{hint}</p> : null}
    </article>
  )
}
