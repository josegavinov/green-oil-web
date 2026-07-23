import styles from './RouteFallback.module.css'

/** Placeholder mientras se descarga el chunk de una ruta. */
export function RouteFallback() {
  return (
    <div className={styles.fallback} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden />
      <span className="sr-only">Cargando…</span>
    </div>
  )
}
