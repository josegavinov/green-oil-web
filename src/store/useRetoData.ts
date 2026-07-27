import { useCallback, useEffect, useRef, useState } from 'react'
import { isSupabaseConfigured } from '@/lib/supabase'
import { fetchRetoData } from '@/lib/reto'
import type { RetoData } from '@/lib/reto'

export type RetoStatus =
  /** Faltan las variables de entorno de Supabase. */
  | 'unconfigured'
  | 'loading'
  | 'ready'
  | 'error'

/**
 * Datos del Reto Ciudadano con refresco automático: sondea cada
 * `pollMs` y también al volver la pestaña a primer plano, para que
 * el ranking proyectado en la feria se mantenga vivo sin recargar.
 */
export function useRetoData(pollMs = 15000) {
  const [data, setData] = useState<RetoData>({
    participants: [],
    deliveries: [],
    pledges: [],
  })
  const [status, setStatus] = useState<RetoStatus>(
    isSupabaseConfigured ? 'loading' : 'unconfigured',
  )
  // Evita que un sondeo fallido borre datos que ya se mostraban.
  const hasDataRef = useRef(false)

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) return
    try {
      const next = await fetchRetoData()
      hasDataRef.current = true
      setData(next)
      setStatus('ready')
    } catch {
      setStatus(hasDataRef.current ? 'ready' : 'error')
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return

    void refresh()
    const timer = window.setInterval(() => void refresh(), pollMs)

    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh, pollMs])

  return {
    participants: data.participants,
    deliveries: data.deliveries,
    pledges: data.pledges,
    status,
    refresh,
  }
}
