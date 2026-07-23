import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu, RefreshCw, Sparkles, X } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { formatNumber } from '@/lib/format'
import { cityName } from '@/data/cities'
import { ROLE_LABEL, navFor } from './navigation'
import styles from './AppShell.module.css'

/** Iniciales para el avatar ("Green Burger Co." → "GB"). */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

export function AppShell() {
  const { account, logout, resetDemo } = useApp()
  const { notify } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  // Cierra el menú móvil al navegar.
  useEffect(() => setMenuOpen(false), [location.pathname])

  // Bloquea el scroll del fondo mientras el menú móvil está abierto.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  if (!account) return null

  const items = navFor(account.role)
  const activeItem = items
    .filter((item) =>
      item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to),
    )
    .sort((a, b) => b.to.length - a.to.length)[0]

  const handleLogout = () => {
    logout()
    navigate('/', { replace: true })
    notify('Sesión cerrada.', 'info')
  }

  const handleReset = () => {
    resetDemo()
    navigate('/', { replace: true })
    notify('Datos de demostración restaurados.', 'success')
  }

  return (
    <div className={styles.shell}>
      <div
        className={`${styles.overlay} ${menuOpen ? styles.overlayVisible : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden
      />

      <aside
        className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ''}`}
      >
        <div className={styles.sidebarHeader}>
          <NavLink to="/" aria-label="Ir al inicio">
            <Logo size="sm" />
          </NavLink>
          <Button
            variant="ghost"
            size="sm"
            className={styles.closeButton}
            onClick={() => setMenuOpen(false)}
            aria-label="Cerrar menú"
            icon={<X size={18} />}
          />
        </div>

        <div className={styles.roleTag}>
          <p className={styles.roleTagLabel}>
            {ROLE_LABEL[account.role]} · {cityName(account.cityId)}
          </p>
          <p className={styles.roleTagName} title={account.name}>
            {account.name}
          </p>
        </div>

        <nav className={styles.nav} aria-label="Navegación principal">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
              }
            >
              <Icon size={18} aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            onClick={handleReset}
            icon={<RefreshCw size={16} />}
          >
            Reiniciar demo
          </Button>
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            onClick={handleLogout}
            icon={<LogOut size={16} />}
          >
            Cerrar sesión
          </Button>
          <p className={styles.demoNote}>
            Prototipo de demostración. Los datos se guardan sólo en este
            navegador.
          </p>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <Button
              variant="ghost"
              size="sm"
              className={styles.menuButton}
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menú"
              icon={<Menu size={20} />}
            />
            <h1 className={styles.pageTitle}>
              {activeItem?.label ?? 'GreenOil'}
            </h1>
          </div>

          <div className={styles.topbarRight}>
            {account.role === 'restaurant' ? (
              <span className={styles.pointsPill}>
                <Sparkles size={15} aria-hidden />
                {formatNumber(account.points)} pts
              </span>
            ) : null}
            <ThemeToggle />
            <span className={styles.avatar} title={account.name}>
              {initials(account.name)}
            </span>
          </div>
        </header>

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
