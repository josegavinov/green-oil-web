import { createContext } from 'react'
import type { Account, Pickup, RedemptionStatus, Role } from '@/types'

export interface RegisterInput {
  name: string
  email: string
  password: string
  phone: string
  address: string
  role: Role
  cityId: string
}

export interface ActionResult {
  ok: boolean
  error?: string
  /** Rol de la cuenta, cuando la acción abre una sesión. */
  role?: Role
}

export interface AppContextValue {
  /** Todas las cuentas de la demo (restaurantes + municipios). */
  accounts: Account[]
  /** Cuenta con sesión activa, o null. */
  account: Account | null
  /** Sesión iniciada. */
  isAuthenticated: boolean

  register: (input: RegisterInput) => ActionResult
  login: (email: string, password: string) => ActionResult
  /** Acceso rápido con una cuenta sembrada, para demos en vivo. */
  loginAsDemo: (role: Role) => ActionResult
  logout: () => void

  updateProfile: (patch: Partial<Omit<Account, 'id' | 'role'>>) => ActionResult

  /** El restaurante solicita el retiro. No acredita puntos todavía. */
  requestPickup: (input: { liters: number; date: string }) => ActionResult
  /** Avanza pendiente → programada → en_ruta. No llega a recolectada. */
  advancePickup: (accountId: string, pickupId: string) => void
  /**
   * El municipio confirma la recolección con los litros pesados.
   * Es el único punto donde se acreditan puntos y se emiten certificados.
   */
  confirmPickup: (
    accountId: string,
    pickupId: string,
    collectedLiters: number,
  ) => ActionResult
  /** El restaurante retira una solicitud que aún no se recolectó. */
  cancelPickup: (pickupId: string) => ActionResult

  /** El restaurante canjea: descuenta puntos y deja el canje pendiente. */
  redeem: (rewardId: string) => ActionResult
  /** El municipio confirma que entregó la recompensa. */
  deliverRedemption: (accountId: string, redemptionId: string) => void

  /** Restaura las cuentas de demostración y cierra la sesión. */
  resetDemo: () => void
}

export const AppContext = createContext<AppContextValue | null>(null)

/**
 * Ciclo de vida de una recolección. El paso a "recolectada" no se hace
 * con advancePickup sino con confirmPickup, porque exige los litros reales.
 */
export const PICKUP_FLOW: Pickup['status'][] = [
  'pendiente',
  'programada',
  'en_ruta',
  'recolectada',
]

export const PICKUP_STATUS_LABEL: Record<Pickup['status'], string> = {
  pendiente: 'Pendiente',
  programada: 'Programada',
  en_ruta: 'En ruta',
  recolectada: 'Recolectada',
}

export const REDEMPTION_STATUS_LABEL: Record<RedemptionStatus, string> = {
  solicitado: 'Por entregar',
  entregado: 'Entregado',
}
