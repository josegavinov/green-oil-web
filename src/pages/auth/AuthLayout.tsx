import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import styles from './AuthLayout.module.css'

const FEATURES = [
  'Recolección programada puerta a puerta',
  'Puntos canjeables por beneficios reales',
  'Trazabilidad de cada litro entregado',
  'Reportes de impacto ambiental',
]

interface AuthLayoutProps {
  title: string
  subtitle: string
  asideTitle: ReactNode
  asideText: string
  children: ReactNode
}

export function AuthLayout({
  title,
  subtitle,
  asideTitle,
  asideText,
  children,
}: AuthLayoutProps) {
  return (
    <div className={styles.layout}>
      <aside className={styles.aside}>
        <div className={styles.asideTop}>
          <Link to="/" aria-label="Ir al inicio">
            <Logo size="md" />
          </Link>
        </div>

        <div className={styles.asideInner}>
          <h1 className={styles.asideTitle}>{asideTitle}</h1>
          <p className={styles.asideText}>{asideText}</p>

          <ul className={styles.features}>
            {FEATURES.map((feature) => (
              <li key={feature} className={styles.feature}>
                <span className={styles.featureIcon}>
                  <Check size={14} strokeWidth={3} aria-hidden />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <p className={styles.asideFoot}>
          Prototipo de demostración · GreenOil {new Date().getFullYear()}
        </p>
      </aside>

      <section className={styles.panel}>
        <div className={styles.panelTop}>
          <Link to="/" className={styles.backLink}>
            <ArrowLeft size={16} aria-hidden />
            Volver al inicio
          </Link>
          <ThemeToggle />
        </div>

        <div className={styles.card}>
          <div className={styles.mobileLogo}>
            <Logo size="md" />
          </div>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.subtitle}>{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  )
}

export const authStyles = styles
