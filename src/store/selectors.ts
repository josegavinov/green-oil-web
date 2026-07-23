/* ============================================================
   Derivaciones puras sobre el estado.
   Cualquier vista que necesite un agregado lo pide aquí, en vez
   de recalcularlo por su cuenta (el mockup tenía tres rankings
   distintos que no coincidían entre sí).

   Casi todas aceptan `cityId`: el municipio ve sólo su ciudad.
   Omitirlo devuelve el agregado de todo el programa, que es lo
   que muestra la landing pública.
   ============================================================ */

import type {
  Account,
  ImpactMetrics,
  Pickup,
  RankingEntry,
  Redemption,
} from '@/types'
import { impactFor, levelForPoints } from '@/lib/impact'
import { monthLabel } from '@/lib/format'

export function restaurantsOf(
  accounts: Account[],
  cityId?: string,
): Account[] {
  return accounts.filter(
    (a) => a.role === 'restaurant' && (!cityId || a.cityId === cityId),
  )
}

/** Ranking de restaurantes por puntos históricos, descendente. */
export function buildRanking(
  accounts: Account[],
  cityId?: string,
  currentId?: string | null,
): RankingEntry[] {
  return restaurantsOf(accounts, cityId)
    .slice()
    .sort(
      (a, b) =>
        b.lifetimePoints - a.lifetimePoints || a.name.localeCompare(b.name),
    )
    .map((a, index) => ({
      accountId: a.id,
      name: a.name,
      points: a.lifetimePoints,
      liters: a.liters,
      level: levelForPoints(a.lifetimePoints),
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
  pendingRedemptions: number
  activeRestaurants: number
}

/** Agregados del programa, para el panel municipal y la landing. */
export function buildCityStats(
  accounts: Account[],
  cityId?: string,
): CityStats {
  const restaurants = restaurantsOf(accounts, cityId)
  const liters = restaurants.reduce((sum, a) => sum + a.liters, 0)
  const points = restaurants.reduce((sum, a) => sum + a.lifetimePoints, 0)

  const pendingPickups = restaurants.reduce(
    (sum, a) => sum + a.pickups.filter((p) => p.status !== 'recolectada').length,
    0,
  )

  const pendingRedemptions = restaurants.reduce(
    (sum, a) =>
      sum + a.redemptions.filter((r) => r.status === 'solicitado').length,
    0,
  )

  return {
    restaurants: restaurants.length,
    liters,
    points,
    impact: impactFor(liters),
    pendingPickups,
    pendingRedemptions,
    activeRestaurants: restaurants.filter((a) => a.liters > 0).length,
  }
}

export interface MonthlyPoint {
  month: string
  liters: number
  points: number
}

/**
 * Serie de los últimos `months` meses.
 * Sólo cuenta recolecciones confirmadas: una solicitud pendiente todavía
 * no representa litros recuperados.
 */
export function monthlySeries(pickups: Pickup[], months = 7): MonthlyPoint[] {
  const today = new Date()
  const buckets = new Map<string, MonthlyPoint>()
  const order: string[] = []

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1)
    const key = `${date.getFullYear()}-${date.getMonth()}`
    order.push(key)
    buckets.set(key, {
      month: monthLabel(date.getMonth()),
      liters: 0,
      points: 0,
    })
  }

  pickups.forEach((pickup) => {
    if (pickup.status !== 'recolectada' || pickup.collectedLiters === null) {
      return
    }
    const reference = pickup.collectedAt ?? pickup.date
    const [year, month] = reference.split('-').map(Number)
    if (!year || !month) return

    const bucket = buckets.get(`${year}-${month - 1}`)
    if (!bucket) return

    bucket.liters += pickup.collectedLiters
    bucket.points += pickup.points
  })

  return order.map((key) => buckets.get(key)!)
}

/** Recolección junto con el restaurante al que pertenece. */
export interface PickupWithOwner extends Pickup {
  accountId: string
  accountName: string
}

export function allPickups(
  accounts: Account[],
  cityId?: string,
): PickupWithOwner[] {
  return restaurantsOf(accounts, cityId)
    .flatMap((a) =>
      a.pickups.map((p) => ({
        ...p,
        accountId: a.id,
        accountName: a.name,
      })),
    )
    .sort((a, b) => b.date.localeCompare(a.date))
}

/** Canje junto con el restaurante que lo solicitó. */
export interface RedemptionWithOwner extends Redemption {
  accountId: string
  accountName: string
}

export function allRedemptions(
  accounts: Account[],
  cityId?: string,
): RedemptionWithOwner[] {
  return restaurantsOf(accounts, cityId)
    .flatMap((a) =>
      a.redemptions.map((r) => ({
        ...r,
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

/** Litros de una recolección: los pesados si existen, si no los declarados. */
export function pickupLiters(pickup: Pickup): number {
  return pickup.collectedLiters ?? pickup.requestedLiters
}
