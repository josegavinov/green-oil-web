import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Al cambiar de ruta el navegador conserva la posición de scroll,
 * lo que hace que una página nueva aparezca "a mitad". Esto lo corrige.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    // Los enlaces con ancla (#impacto) sí deben desplazarse a su destino.
    if (hash) return
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])

  return null
}
