/* ============================================================
   Reglas de negocio de GreenOil.
   Antes vivían duplicadas (y divergentes) en script.js,
   dashboard.js y municipio.js. Aquí hay una sola versión.
   ============================================================ */

import type { ImpactMetrics, Level } from '@/types'

/** Puntos otorgados por litro entregado. */
export const POINTS_PER_LITER = 10

/** Factores de conversión ambiental (referencias del programa). */
export const IMPACT_FACTORS = {
  /** kg de CO₂ que se evitan por litro reciclado. */
  co2PerLiter: 2.5,
  /** litros de agua que 1 L de aceite dejaría de contaminar. */
  waterPerLiter: 1000,
  /** litros necesarios para equivaler a un árbol plantado. */
  litersPerTree: 20,
} as const

/** Umbral de puntos de cada nivel, de mayor a menor. */
export const LEVELS: { level: Level; min: number; color: string }[] = [
  { level: 'Platino', min: 10000, color: 'var(--accent-violet)' },
  { level: 'Oro', min: 5000, color: 'var(--accent-amber)' },
  { level: 'Plata', min: 2000, color: 'var(--gray-400)' },
  { level: 'Bronce', min: 0, color: '#b45309' },
]

/** Meta mensual de litros por restaurante. */
export const MONTHLY_GOAL_LITERS = 100

export function pointsForLiters(liters: number): number {
  return Math.round(liters * POINTS_PER_LITER)
}

export function levelForPoints(points: number): Level {
  return LEVELS.find((l) => points >= l.min)?.level ?? 'Bronce'
}

export function levelColor(level: Level): string {
  return LEVELS.find((l) => l.level === level)?.color ?? 'var(--gray-400)'
}

/**
 * Progreso hacia el siguiente nivel.
 * Devuelve null en `next` cuando ya se alcanzó el nivel máximo.
 */
export function levelProgress(points: number): {
  current: Level
  next: Level | null
  pointsToNext: number
  percent: number
} {
  const current = levelForPoints(points)
  const ascending = [...LEVELS].reverse()
  const index = ascending.findIndex((l) => l.level === current)
  const next = ascending[index + 1]

  if (!next) {
    return { current, next: null, pointsToNext: 0, percent: 100 }
  }

  const floor = ascending[index].min
  const span = next.min - floor
  const percent = span > 0 ? ((points - floor) / span) * 100 : 0

  return {
    current,
    next: next.level,
    pointsToNext: Math.max(next.min - points, 0),
    percent: Math.min(Math.max(percent, 0), 100),
  }
}

export function impactFor(liters: number): ImpactMetrics {
  return {
    liters,
    co2Avoided: liters * IMPACT_FACTORS.co2PerLiter,
    waterProtected: liters * IMPACT_FACTORS.waterPerLiter,
    treesEquivalent: Math.floor(liters / IMPACT_FACTORS.litersPerTree),
  }
}

/** Porcentaje de la meta mensual cubierto (tope 100). */
export function goalProgress(liters: number): number {
  return Math.min((liters / MONTHLY_GOAL_LITERS) * 100, 100)
}
