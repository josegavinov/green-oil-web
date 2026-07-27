/* ============================================================
   Modelo de dominio GreenOil
   Un único modelo compartido por toda la app (el mockup tenía
   dos modelos incompatibles: "greenoilUser" y "greenoil_user").
   ============================================================ */

/** Rol con el que se navega la aplicación. */
export type Role = 'restaurant' | 'city'

/**
 * Estado del ciclo de vida de una recolección.
 * Los puntos se acreditan sólo al llegar a "recolectada", cuando el
 * municipio confirma los litros realmente pesados.
 */
export type PickupStatus = 'pendiente' | 'programada' | 'en_ruta' | 'recolectada'

/** Nivel de fidelización, derivado de los puntos acumulados. */
export type Level = 'Bronce' | 'Plata' | 'Oro' | 'Platino'

/** Estado de un canje: el municipio debe confirmar la entrega. */
export type RedemptionStatus = 'solicitado' | 'entregado'

/** Ciudad que opera su propio programa GreenOil. */
export interface City {
  id: string
  name: string
  province: string
  /** Centro del mapa. */
  center: [number, number]
  zoom: number
}

/** Una solicitud de recolección de aceite. */
export interface Pickup {
  id: string
  /** ISO date (YYYY-MM-DD) de la entrega prevista. */
  date: string
  /** Litros declarados por el restaurante al solicitar. */
  requestedLiters: number
  /** Litros pesados por el municipio. null hasta que se confirma. */
  collectedLiters: number | null
  /** Puntos acreditados. 0 hasta que se confirma la recolección. */
  points: number
  status: PickupStatus
  /** ISO date en que el municipio confirmó la recolección. */
  collectedAt: string | null
}

/** Un canje de puntos por una recompensa del catálogo. */
export interface Redemption {
  id: string
  /** ISO date (YYYY-MM-DD) de la solicitud de canje. */
  date: string
  rewardId: string
  rewardName: string
  points: number
  status: RedemptionStatus
  /** ISO date en que el municipio marcó la entrega. */
  deliveredAt: string | null
}

/** Certificado emitido al alcanzar un nivel. */
export interface Certificate {
  level: Level
  /** ISO date en que se alcanzó el nivel. */
  date: string
}

/** Cuenta de la aplicación. Restaurantes y municipio comparten forma. */
export interface Account {
  id: string
  role: Role
  /** Ciudad a la que pertenece la cuenta. */
  cityId: string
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
  /** Litros efectivamente recolectados (confirmados por el municipio). */
  liters: number
  /** Puntos disponibles, ya descontados los canjes. */
  points: number
  /** Puntos ganados históricamente. Determina el nivel; no baja al canjear. */
  lifetimePoints: number
  pickups: Pickup[]
  redemptions: Redemption[]
  certificates: Certificate[]
  /** true para las cuentas sembradas por la demo. */
  isDemo: boolean
}

/** Recompensa del catálogo de canje. */
export interface Reward {
  id: string
  name: string
  description: string
  cost: number
  /** Nivel mínimo requerido, además del costo en puntos. */
  minLevel: Level
  icon: 'ticket' | 'shopping' | 'award' | 'megaphone' | 'wrench' | 'leaf'
}

/** Ruta de recolección mostrada en el panel municipal y el mapa. */
export interface Route {
  id: string
  cityId: string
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

/* ============================================================
   Reto Ciudadano
   Programa abierto a la ciudadanía (piloto en ferias). A diferencia
   del resto de la app, estos datos viven en Supabase porque los
   participantes se inscriben desde sus propios teléfonos.
   ============================================================ */

/** Ciudadano inscrito en el Reto. Registro exprés: sin contraseña. */
export interface RetoParticipant {
  id: string
  name: string
  /** Cédula o teléfono, sólo dígitos. Identifica al participante. */
  contact: string
  /** ISO datetime de la inscripción. */
  createdAt: string
}

/** Entrega de aceite validada en el stand por el equipo del programa. */
export interface RetoDelivery {
  id: string
  participantId: string
  liters: number
  points: number
  /** ISO datetime en que se registró la entrega. */
  createdAt: string
}

/**
 * Aviso de entrega: el ciudadano declara cuántos litros llevará.
 * No otorga puntos; es el equivalente ciudadano de "solicitar
 * recolección". Pasa a "entregada" cuando el stand pesa y confirma.
 */
export interface RetoPledge {
  id: string
  participantId: string
  /** Litros declarados por el ciudadano. */
  liters: number
  status: 'anunciada' | 'entregada'
  /** Entrega confirmada que la cerró; null mientras está pendiente. */
  deliveryId: string | null
  /** ISO datetime del aviso. */
  createdAt: string
}

/** Fila del ranking del Reto, ya agregada y ordenada. */
export interface RetoRankingEntry {
  participantId: string
  name: string
  liters: number
  points: number
  deliveries: number
  position: number
  /** true si corresponde al participante inscrito desde este dispositivo. */
  isCurrentUser: boolean
}

/** Métricas de impacto ambiental derivadas de los litros reciclados. */
export interface ImpactMetrics {
  liters: number
  co2Avoided: number
  waterProtected: number
  treesEquivalent: number
}
