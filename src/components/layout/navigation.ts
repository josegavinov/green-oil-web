import {
  Building2,
  Gift,
  LayoutDashboard,
  Map,
  Route,
  Store,
  Trophy,
  Truck,
  UserRound,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Role } from '@/types'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Coincidencia exacta de ruta (para el índice de cada sección). */
  end?: boolean
}

/** Raíz de cada rol. Un solo sitio donde vive esta correspondencia. */
export const ROLE_HOME: Record<Role, string> = {
  restaurant: '/app',
  city: '/municipio',
}

export const ROLE_LABEL: Record<Role, string> = {
  restaurant: 'Restaurante',
  city: 'Municipio',
}

const RESTAURANT_NAV: NavItem[] = [
  { to: '/app', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/app/recolecciones', label: 'Recolecciones', icon: Truck },
  { to: '/app/recompensas', label: 'Recompensas', icon: Gift },
  { to: '/app/ranking', label: 'Ranking', icon: Trophy },
  { to: '/app/mapa', label: 'Mapa', icon: Map },
  { to: '/app/perfil', label: 'Perfil', icon: UserRound },
]

const CITY_NAV: NavItem[] = [
  { to: '/municipio', label: 'Panel general', icon: Building2, end: true },
  { to: '/municipio/restaurantes', label: 'Restaurantes', icon: Store },
  { to: '/municipio/recolecciones', label: 'Recolecciones', icon: Truck },
  { to: '/municipio/recompensas', label: 'Recompensas', icon: Gift },
  { to: '/municipio/rutas', label: 'Rutas', icon: Route },
  { to: '/municipio/mapa', label: 'Mapa', icon: Map },
  { to: '/municipio/reto', label: 'Reto Ciudadano', icon: Users },
]

export function navFor(role: Role): NavItem[] {
  return role === 'city' ? CITY_NAV : RESTAURANT_NAV
}
