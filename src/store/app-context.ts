import { createContext } from 'react'
import type { Account, Pickup, Role } from '@/types'

export interface RegisterInput {
  name: string
  email: string
  password: string
  phone: string
  address: string
  role: Role
}

export interface ActionResult {
  ok: boolean
  error?: string
  /** Rol de la cuenta, cuando la acción abre una sesión. */
  role?: Role
}

export interface AppContextValue {
  /** Todas las cuentas de la demo (restaurantes + municipio). */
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
  requestPickup: (input: { liters: number; date: string }) => ActionResult
  /** Avanza una recolección al siguiente estado (rol municipio). */
  advancePickup: (accountId: string, pickupId: string) => void
  cancelPickup: (pickupId: string) => void
  redeem: (rewardId: string) => ActionResult

  /** Restaura las cuentas de demostración y cierra la sesión. */
  resetDemo: () => void
}

export const AppContext = createContext<AppContextValue | null>(null)

/** Orden del ciclo de vida de una recolección. */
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
