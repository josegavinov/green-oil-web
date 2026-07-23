/* ============================================================
   Acceso tipado a localStorage.
   Toda escritura pasa por aquí para que las claves vivan en un
   solo sitio y un JSON corrupto nunca rompa la app.
   ============================================================ */

export const STORAGE_KEYS = {
  accounts: 'greenoil.accounts',
  session: 'greenoil.session',
  theme: 'greenoil.theme',
  seedVersion: 'greenoil.seedVersion',
} as const

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Cuota llena o modo privado: la demo sigue funcionando en memoria.
  }
}

export function removeStorage(key: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(key)
  } catch {
    /* no-op */
  }
}

/** Borra todo el estado de GreenOil (botón "reiniciar demo"). */
export function clearAllStorage(): void {
  Object.values(STORAGE_KEYS).forEach(removeStorage)
}

/** ID corto y legible, suficiente para una demo sin backend. */
export function createId(prefix = 'id'): string {
  const random = Math.random().toString(36).slice(2, 8)
  return `${prefix}_${Date.now().toString(36)}${random}`
}
