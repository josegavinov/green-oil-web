import { Droplets } from 'lucide-react'
import styles from './Logo.module.css'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  /** Oculta el texto y deja sólo la marca. */
  markOnly?: boolean
}

const SIZES = {
  sm: { box: 30, icon: 16, font: 'var(--text-base)' },
  md: { box: 38, icon: 20, font: 'var(--text-xl)' },
  lg: { box: 46, icon: 24, font: 'var(--text-2xl)' },
} as const

export function Logo({ size = 'md', markOnly }: LogoProps) {
  const dimensions = SIZES[size]

  return (
    <span className={styles.logo}>
      <span
        className={styles.mark}
        style={{ width: dimensions.box, height: dimensions.box }}
      >
        <Droplets size={dimensions.icon} strokeWidth={2.4} aria-hidden />
      </span>
      {markOnly ? null : (
        <span className={styles.text} style={{ fontSize: dimensions.font }}>
          Green<span>Oil</span>
        </span>
      )}
    </span>
  )
}
