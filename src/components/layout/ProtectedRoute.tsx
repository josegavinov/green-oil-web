import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { Role } from '@/types'
import { useApp } from '@/store/useApp'
import { ROLE_HOME } from './navigation'

interface ProtectedRouteProps {
  /** Rol exigido para ver la sección. */
  role: Role
  children: ReactNode
}

/**
 * Puerta de acceso de la demo: sin sesión manda a /login, y con el rol
 * equivocado redirige al panel que sí corresponde (en vez de mostrar
 * un panel municipal a un restaurante, como pasaba en el mockup).
 */
export function ProtectedRoute({ role, children }: ProtectedRouteProps) {
  const { account } = useApp()
  const location = useLocation()

  if (!account) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (account.role !== role) {
    return <Navigate to={ROLE_HOME[account.role]} replace />
  }

  return <>{children}</>
}
