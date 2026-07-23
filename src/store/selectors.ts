/* ============================================================
   Derivaciones puras sobre el estado.
   Cualquier vista que necesite un agregado lo pide aquí, en vez
   de recalcularlo por su cuenta (el mockup tenía tres rankings
   distintos que no coincidían entre sí).
   ============================================================ */

import type { Account, ImpactMetrics, Pickup, RankingEntry } from '@/types'
import { impactFor, levelForPoints } from '@/lib/impact'
import { monthLabel } from '@/lib/format'

export function restaurantsOf(accounts: Account[]): Account[] {
  return accounts.filter((a) => a.role === 'restaurant')
}

/** Ranking de restaurantes por puntos, descendente. */
export function buildRanking(
  accounts: Account[],
  currentId?: string | null,
): RankingEntry[] {
  return restaurantsOf(accounts)
    .slice()
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
    .map((a, index) => ({
      accountId: a.id,
      name: a.name,
      points: a.points,
      liters: a.liters,
      level: levelForPoints(a.points),
      position: index + 1,
      isCurrentUser: a.id === currentId,
    }))
}

export interface CityStats {
  restaurants: number
  liters: number
  points: number
  impact: ImpactMetrics
  pendingPickups: number
  activeRestaurants: number
}

/** Agregados del programa completo, para el panel municipal. */
export function buildCityStats(accounts: Account[]): CityStats {
  const restaurants = restaurantsOf(accounts)
  const liters = restaurants.reduce((sum, a) => sum + a.liters, 0)
  const points = restaurants.reduce((sum, a) => sum + a.points, 0)

  const pendingPickups = restaurants.reduce(
    (sum, a) =>
      sum + a.pickups.filter((p) => p.status !== 'recolectada').length,
    0,
  )

  return {
    restaurants: restaurants.length,
    liters,
    points,
    impact: impactFor(liters),
    pendingPickups,
    activeRestaurants: restaurants.filter((a) => a.liters > 0).length,
  }
}

export interface MonthlyPoint {
  month: string
  liters: number
  points: number
}

/**
 * Serie de los últimos `months` meses a partir de un set de recolecciones.
 * Devuelve siempre la ventana completa (con ceros) para que el gráfico
 * no cambie de forma cuando hay pocos datos.
 */
export function monthlySeries(
  pickups: Pickup[],
  months = 7,
): MonthlyPoint[] {
  const today = new Date()
  const buckets = new Map<string, MonthlyPoint>()
  const order: string[] = []

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1)
    const key = `${date.getFullYear()}-${date.getMonth()}`
    order.push(key)
    buckets.set(key, { month: monthLabel(date.getMonth()), liters: 0, points: 0 })
  }

  pickups.forEach((pickup) => {
    const [year, month] = pickup.date.split('-').map(Number)
    if (!year || !month) return
    const key = `${year}-${month - 1}`
    const bucket = buckets.get(key)
    if (!bucket) return
    bucket.liters += pickup.liters
    bucket.points += pickup.points
  })

  return order.map((key) => buckets.get(key)!)
}

/** Todas las recolecciones del programa, con el nombre del restaurante. */
export interface PickupWithOwner extends Pickup {
  accountId: string
  accountName: string
}

export function allPickups(accounts: Account[]): PickupWithOwner[] {
  return restaurantsOf(accounts)
    .flatMap((a) =>
      a.pickups.map((p) => ({
        ...p,
        accountId: a.id,
        accountName: a.name,
      })),
    )
    .sort((a, b) => b.date.localeCompare(a.date))
}

/** Recolecciones ordenadas de más reciente a más antigua. */
export function sortedPickups(pickups: Pickup[]): Pickup[] {
  return pickups.slice().sort((a, b) => b.date.localeCompare(a.date))
}
