import { Suspense, lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { ScrollToTop } from '@/components/layout/ScrollToTop'
import { RouteFallback } from '@/components/layout/RouteFallback'

import { Landing } from '@/pages/Landing'
import { Login } from '@/pages/auth/Login'
import { Register } from '@/pages/auth/Register'
import { NotFound } from '@/pages/NotFound'

/*
 * Las vistas internas se cargan bajo demanda: Recharts y Leaflet pesan
 * más que todo el resto de la app junta y no hacen falta hasta que el
 * usuario entra a su panel.
 */
const Dashboard = lazy(() =>
  import('@/pages/restaurant/Dashboard').then((m) => ({ default: m.Dashboard })),
)
const Pickups = lazy(() =>
  import('@/pages/restaurant/Pickups').then((m) => ({ default: m.Pickups })),
)
const Rewards = lazy(() =>
  import('@/pages/restaurant/Rewards').then((m) => ({ default: m.Rewards })),
)
const Ranking = lazy(() =>
  import('@/pages/restaurant/Ranking').then((m) => ({ default: m.Ranking })),
)
const RestaurantMap = lazy(() =>
  import('@/pages/restaurant/RestaurantMap').then((m) => ({
    default: m.RestaurantMap,
  })),
)
const Profile = lazy(() =>
  import('@/pages/restaurant/Profile').then((m) => ({ default: m.Profile })),
)

const CityOverview = lazy(() =>
  import('@/pages/city/CityOverview').then((m) => ({ default: m.CityOverview })),
)
const CityRestaurants = lazy(() =>
  import('@/pages/city/CityRestaurants').then((m) => ({
    default: m.CityRestaurants,
  })),
)
const CityPickups = lazy(() =>
  import('@/pages/city/CityPickups').then((m) => ({ default: m.CityPickups })),
)
const CityRewards = lazy(() =>
  import('@/pages/city/CityRewards').then((m) => ({ default: m.CityRewards })),
)
const CityRoutes = lazy(() =>
  import('@/pages/city/CityRoutes').then((m) => ({ default: m.CityRoutes })),
)
const CityMap = lazy(() =>
  import('@/pages/city/CityMap').then((m) => ({ default: m.CityMap })),
)
const CityReto = lazy(() =>
  import('@/pages/city/CityReto').then((m) => ({ default: m.CityReto })),
)

/* Reto Ciudadano: páginas públicas, sin sesión. Los participantes
   llegan escaneando un QR en la feria desde su propio teléfono. */
const RetoRanking = lazy(() =>
  import('@/pages/reto/RetoRanking').then((m) => ({ default: m.RetoRanking })),
)
const RetoRegister = lazy(() =>
  import('@/pages/reto/RetoRegister').then((m) => ({
    default: m.RetoRegister,
  })),
)

export function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* ---------- Público ---------- */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/reto" element={<RetoRanking />} />
          <Route path="/reto/registro" element={<RetoRegister />} />

          {/* ---------- Rol: restaurante ---------- */}
          <Route
            path="/app"
            element={
              <ProtectedRoute role="restaurant">
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="recolecciones" element={<Pickups />} />
            <Route path="recompensas" element={<Rewards />} />
            <Route path="ranking" element={<Ranking />} />
            <Route path="mapa" element={<RestaurantMap />} />
            <Route path="perfil" element={<Profile />} />
          </Route>

          {/* ---------- Rol: municipio ---------- */}
          <Route
            path="/municipio"
            element={
              <ProtectedRoute role="city">
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<CityOverview />} />
            <Route path="restaurantes" element={<CityRestaurants />} />
            <Route path="recolecciones" element={<CityPickups />} />
            <Route path="recompensas" element={<CityRewards />} />
            <Route path="rutas" element={<CityRoutes />} />
            <Route path="mapa" element={<CityMap />} />
            <Route path="reto" element={<CityReto />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  )
}
