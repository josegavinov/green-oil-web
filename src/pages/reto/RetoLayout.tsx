import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/ui/Logo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import styles from './RetoLayout.module.css'

/**
 * Cascarón de las páginas públicas del Reto Ciudadano.
 * No exige sesión: cualquiera que escanee el QR de la feria
 * aterriza aquí desde su teléfono.
 */
export function RetoLayout({
  actions,
  children,
}: {
  /** Botones del encabezado, distintos en cada página. */
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand} aria-label="GreenOil, inicio">
            <Logo />
            <span className={styles.brandTag}>Reto Ciudadano</span>
          </Link>
          <div className={styles.actions}>
            <ThemeToggle />
            {actions}
          </div>
        </div>
      </header>

      <main className={styles.main}>{children}</main>

      <footer className={styles.footer}>
        GreenOil · Piloto de validación con la ciudadanía ·{' '}
        <Link to="/">Conoce el programa</Link>
      </footer>
    </div>
  )
}
