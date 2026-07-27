import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  Check,
  Droplets,
  Gift,
  Leaf,
  LogIn,
  Sparkles,
  Store,
  TreePine,
  Truck,
} from 'lucide-react'
import { useApp } from '@/store/useApp'
import { buildCityStats } from '@/store/selectors'
import { CITIES } from '@/data/cities'
import { Logo } from '@/components/ui/Logo'
import { Button, ButtonLink } from '@/components/ui/Button'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { ROLE_HOME } from '@/components/layout/navigation'
import { formatCompact, formatNumber } from '@/lib/format'
import styles from './Landing.module.css'

const STEPS = [
  {
    title: 'Registra tu restaurante',
    text: 'Creas la cuenta con los datos de tu local y quedas visible para las rutas municipales de tu zona.',
  },
  {
    title: 'Solicita la recolección',
    text: 'Indicas cuántos litros de aceite usado tienes. El camión pasa por tu local y el municipio pesa la entrega.',
  },
  {
    title: 'Acumula y canjea puntos',
    text: 'Al confirmarse el peso recibes 10 puntos por litro. Los canjeas por vouchers, publicidad municipal o certificaciones.',
  },
]

const RESTAURANT_BENEFITS = [
  'Retiro gratuito del aceite usado en tu local',
  '10 puntos por cada litro recolectado y pesado',
  'Certificado imprimible por cada nivel alcanzado',
  'Recompensas exclusivas al subir de nivel',
]

const CITY_BENEFITS = [
  'Padrón de establecimientos adheridos por ciudad',
  'Confirmación del peso real de cada entrega',
  'Control de entrega de las recompensas canjeadas',
  'Indicadores ambientales para rendición de cuentas',
]

export function Landing() {
  const { accounts, account } = useApp()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Las cifras salen de los mismos datos que ve el panel municipal.
  const stats = useMemo(() => buildCityStats(accounts), [accounts])

  return (
    <>
      <header
        className={`${styles.nav} ${scrolled ? styles.navScrolled : ''}`}
      >
        <div className={`container ${styles.navInner}`}>
          <Link to="/" aria-label="GreenOil, inicio">
            <Logo />
          </Link>

          <nav className={styles.navLinks}>
            <a className={styles.navLink} href="#como-funciona">
              Cómo funciona
            </a>
            <a className={styles.navLink} href="#impacto">
              Impacto
            </a>
            <a className={styles.navLink} href="#beneficios">
              Beneficios
            </a>
            <Link className={styles.navLink} to="/reto">
              Reto Ciudadano
            </Link>
          </nav>

          <div className={styles.navActions}>
            <ThemeToggle />
            {account ? (
              <ButtonLink to={ROLE_HOME[account.role]} size="sm">
                Ir a mi panel
              </ButtonLink>
            ) : (
              <>
                <ButtonLink
                  to="/login"
                  variant="ghost"
                  size="sm"
                  className={styles.navHideSm}
                  icon={<LogIn size={16} />}
                >
                  Iniciar sesión
                </ButtonLink>
                <ButtonLink to="/registro" size="sm">
                  Crear cuenta
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ---------------- Hero ---------------- */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} aria-hidden />
        <div className={`container ${styles.heroGrid}`}>
          <div>
            <span className={styles.pill}>
              <Leaf size={15} aria-hidden />
              Plataforma ambiental municipal
            </span>

            <h1 className={styles.heroTitle}>
              Convierte tu aceite usado en <em>recompensas reales</em>.
            </h1>

            <p className={styles.heroText}>
              GreenOil conecta restaurantes con el municipio para recolectar
              aceite vegetal usado, evitar que contamine el agua y devolver el
              esfuerzo en beneficios concretos.
            </p>

            <div className={styles.heroActions}>
              <ButtonLink
                to="/registro"
                size="lg"
                icon={<ArrowRight size={18} />}
              >
                Registrar mi restaurante
              </ButtonLink>
              <ButtonLink to="/login" variant="secondary" size="lg">
                Ver la demostración
              </ButtonLink>
            </div>

            <div className={styles.heroStats}>
              <div>
                <p className={styles.heroStatValue}>{CITIES.length}</p>
                <p className={styles.heroStatLabel}>Ciudades</p>
              </div>
              <div>
                <p className={styles.heroStatValue}>
                  {formatNumber(stats.restaurants)}
                </p>
                <p className={styles.heroStatLabel}>Restaurantes</p>
              </div>
              <div>
                <p className={styles.heroStatValue}>
                  {formatCompact(stats.liters)}
                </p>
                <p className={styles.heroStatLabel}>Litros reciclados</p>
              </div>
              <div>
                <p className={styles.heroStatValue}>
                  {formatCompact(stats.impact.waterProtected)}
                </p>
                <p className={styles.heroStatLabel}>Litros de agua protegida</p>
              </div>
            </div>
          </div>

          <div className={styles.phoneWrap}>
            <div className={styles.phone}>
              <div className={styles.phoneScreen}>
                <div className={styles.phoneHeader}>
                  <div>
                    <p className={styles.phoneGreeting}>Bienvenido</p>
                    <p className={styles.phoneName}>El Buen Sabor</p>
                  </div>
                  <span className={styles.phoneAvatar}>EB</span>
                </div>

                <div className={styles.phonePoints}>
                  <p className={styles.phonePointsValue}>4.280</p>
                  <p className={styles.phonePointsLabel}>puntos acumulados</p>
                  <div className={styles.phoneBar}>
                    <div className={styles.phoneBarFill} />
                  </div>
                </div>

                <div className={styles.phoneRow}>
                  <span className={styles.phoneRowIcon}>
                    <Truck size={16} aria-hidden />
                  </span>
                  <div>
                    <p className={styles.phoneRowTitle}>Recolección</p>
                    <p className={styles.phoneRowMeta}>48 litros · hoy</p>
                  </div>
                  <span className={styles.phoneRowValue}>+480</span>
                </div>

                <div className={styles.phoneRow}>
                  <span className={styles.phoneRowIcon}>
                    <Gift size={16} aria-hidden />
                  </span>
                  <div>
                    <p className={styles.phoneRowTitle}>
                      Publicidad municipal
                    </p>
                    <p className={styles.phoneRowMeta}>Canjeado</p>
                  </div>
                  <span className={styles.phoneRowValue}>−1.800</span>
                </div>

                <div className={styles.phoneRow}>
                  <span className={styles.phoneRowIcon}>
                    <Sparkles size={16} aria-hidden />
                  </span>
                  <div>
                    <p className={styles.phoneRowTitle}>Nivel Plata</p>
                    <p className={styles.phoneRowMeta}>
                      720 pts para nivel Oro
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Cómo funciona ---------------- */}
      <section
        id="como-funciona"
        className={`${styles.section} ${styles.sectionAlt}`}
      >
        <div className="container">
          <div className={styles.sectionHead}>
            <p className={styles.sectionEyebrow}>Cómo funciona</p>
            <h2 className={styles.sectionTitle}>
              Tres pasos, sin costo para el restaurante
            </h2>
            <p className={styles.sectionText}>
              El municipio se encarga de la logística. Tu único trabajo es
              separar el aceite y avisarnos cuándo pasar.
            </p>
          </div>

          <div className={styles.steps}>
            {STEPS.map((step, index) => (
              <article key={step.title} className={styles.step}>
                <span className={styles.stepNumber}>{index + 1}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepText}>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Impacto ---------------- */}
      <section id="impacto" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHead}>
            <p className={styles.sectionEyebrow}>Impacto</p>
            <h2 className={styles.sectionTitle}>
              Un litro de aceite contamina mil litros de agua
            </h2>
            <p className={styles.sectionText}>
              Estas son las cifras acumuladas por los restaurantes que ya
              forman parte del programa.
            </p>
          </div>

          <div className={styles.impactGrid}>
            <div className={styles.impactItem}>
              <span className={styles.impactIcon}>
                <Droplets size={24} aria-hidden />
              </span>
              <p className={styles.impactValue}>
                {formatNumber(stats.liters)}
              </p>
              <p className={styles.impactLabel}>Litros de aceite recolectados</p>
            </div>

            <div className={styles.impactItem}>
              <span className={styles.impactIcon}>
                <Leaf size={24} aria-hidden />
              </span>
              <p className={styles.impactValue}>
                {formatNumber(Math.round(stats.impact.co2Avoided))} kg
              </p>
              <p className={styles.impactLabel}>CO₂ evitado</p>
            </div>

            <div className={styles.impactItem}>
              <span className={styles.impactIcon}>
                <TreePine size={24} aria-hidden />
              </span>
              <p className={styles.impactValue}>
                {formatNumber(stats.impact.treesEquivalent)}
              </p>
              <p className={styles.impactLabel}>Árboles equivalentes</p>
            </div>

            <div className={styles.impactItem}>
              <span className={styles.impactIcon}>
                <Sparkles size={24} aria-hidden />
              </span>
              <p className={styles.impactValue}>
                {formatNumber(stats.points)}
              </p>
              <p className={styles.impactLabel}>Puntos entregados</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Beneficios por rol ---------------- */}
      <section
        id="beneficios"
        className={`${styles.section} ${styles.sectionAlt}`}
      >
        <div className="container">
          <div className={styles.sectionHead}>
            <p className={styles.sectionEyebrow}>Beneficios</p>
            <h2 className={styles.sectionTitle}>
              Una plataforma, dos perspectivas
            </h2>
          </div>

          <div className={styles.roles}>
            <article className={styles.role}>
              <span className={styles.roleIcon}>
                <Store size={22} aria-hidden />
              </span>
              <h3 className={styles.roleTitle}>Para restaurantes</h3>
              <div className={styles.roleList}>
                {RESTAURANT_BENEFITS.map((benefit) => (
                  <p key={benefit} className={styles.roleListItem}>
                    <Check size={17} className={styles.roleCheck} aria-hidden />
                    {benefit}
                  </p>
                ))}
              </div>
              <ButtonLink to="/registro" variant="soft">
                Crear cuenta de restaurante
              </ButtonLink>
            </article>

            <article className={`${styles.role} ${styles.roleDark}`}>
              <span className={styles.roleIcon}>
                <Building2 size={22} aria-hidden />
              </span>
              <h3 className={styles.roleTitle}>Para el municipio</h3>
              <div className={styles.roleList}>
                {CITY_BENEFITS.map((benefit) => (
                  <p key={benefit} className={styles.roleListItem}>
                    <Check size={17} className={styles.roleCheck} aria-hidden />
                    {benefit}
                  </p>
                ))}
              </div>
              <Link to="/login">
                <Button variant="secondary" fullWidth>
                  Ver panel municipal
                </Button>
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className={styles.section}>
        <div className="container">
          <div className={styles.cta}>
            <div className={styles.ctaInner}>
              <h2 className={styles.ctaTitle}>
                ¿Listo para reciclar tu aceite?
              </h2>
              <p className={styles.ctaText}>
                Crea tu cuenta en menos de un minuto y solicita tu primera
                recolección hoy mismo.
              </p>
              <div className={styles.ctaActions}>
                <ButtonLink
                  to="/registro"
                  size="lg"
                  variant="secondary"
                  icon={<ArrowRight size={18} />}
                >
                  Comenzar ahora
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Footer ---------------- */}
      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerTop}>
            <div>
              <Logo />
              <p className={styles.footerText}>
                Transformando aceite vegetal usado en un futuro sostenible para
                la ciudad.
              </p>
            </div>

            <div className={styles.footerLinks}>
              <div>
                <p className={styles.footerColTitle}>Plataforma</p>
                <div className={styles.footerCol}>
                  <a href="#como-funciona">Cómo funciona</a>
                  <a href="#impacto">Impacto</a>
                  <a href="#beneficios">Beneficios</a>
                  <Link to="/reto">Reto Ciudadano</Link>
                </div>
              </div>
              <div>
                <p className={styles.footerColTitle}>Acceso</p>
                <div className={styles.footerCol}>
                  <Link to="/login">Iniciar sesión</Link>
                  <Link to="/registro">Crear cuenta</Link>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <span>© {new Date().getFullYear()} GreenOil</span>
            <span>Prototipo de demostración · datos ficticios</span>
          </div>
        </div>
      </footer>
    </>
  )
}
