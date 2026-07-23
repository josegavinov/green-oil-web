/* ============================================================
   Modelo de dominio GreenOil
   Un único modelo compartido por toda la app (el mockup tenía
   dos modelos incompatibles: "greenoilUser" y "greenoil_user").
   ============================================================ */

/** Rol con el que se navega la aplicación. */
export type Role = 'restaurant' | 'city'

/** Estado del ciclo de vida de una recolección. */
export type PickupStatus = 'pendiente' | 'programada' | 'en_ruta' | 'recolectada'

/** Nivel de fidelización, derivado de los puntos acumulados. */
export type Level = 'Bronce' | 'Plata' | 'Oro' | 'Platino'

/** Una solicitud de recolección de aceite. */
export interface Pickup {
  id: string
  /** ISO date (YYYY-MM-DD) */
  date: string
  liters: number
  points: number
  status: PickupStatus
}

/** Un canje de puntos por una recompensa del catálogo. */
export interface Redemption {
  id: string
  /** ISO date (YYYY-MM-DD) */
  date: string
  rewardId: string
  rewardName: string
  points: number
}

/** Cuenta de la aplicación. Restaurantes y municipio comparten forma. */
export interface Account {
  id: string
  role: Role
  name: string
  email: string
  /** Sólo demo: se guarda en claro y se compara literal. No es seguridad. */
  password: string
  phone: string
  address: string
  /** Coordenadas para el mapa. */
  lat: number
  lng: number
  /** ISO datetime de creación. */
  createdAt: string
  liters: number
  points: number
  pickups: Pickup[]
  redemptions: Redemption[]
  /** true para las cuentas sembradas por la demo (no borrables). */
  isDemo: boolean
}

/** Recompensa del catálogo de canje. */
export interface Reward {
  id: string
  name: string
  description: string
  cost: number
  icon: 'ticket' | 'shopping' | 'award' | 'megaphone' | 'wrench' | 'leaf'
}

/** Ruta de recolección mostrada en el panel municipal y el mapa. */
export interface Route {
  id: string
  name: string
  zone: string
  driver: string
  truck: string
  status: 'activa' | 'en_proceso' | 'programada' | 'completada'
  stops: number
  litersCollected: number
  /** Polilínea que recorre el camión. */
  path: [number, number][]
}

/** Fila del ranking, ya calculada y ordenada. */
export interface RankingEntry {
  accountId: string
  name: string
  points: number
  liters: number
  level: Level
  position: number
  /** true si corresponde a la cuenta con la sesión activa. */
  isCurrentUser: boolean
}

/** Métricas de impacto ambiental derivadas de los litros reciclados. */
export interface ImpactMetrics {
  liters: number
  co2Avoided: number
  waterProtected: number
  treesEquivalent: number
}
