import { useMemo } from 'react'
import { Clock, MapPin, Truck } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { restaurantsOf } from '@/store/selectors'
import { routesOf } from '@/data/routes'
import { cityName, findCity } from '@/data/cities'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { CollectionMap } from '@/components/map/CollectionMap'
import { formatDateLong, isoDaysFromNow } from '@/lib/format'
import utils from '@/styles/utils.module.css'

export function RestaurantMap() {
  const { accounts, account } = useApp()

  const restaurants = useMemo(
    () => restaurantsOf(accounts, account?.cityId),
    [accounts, account?.cityId],
  )
  const routes = useMemo(
    () => (account ? routesOf(account.cityId) : []),
    [account],
  )

  if (!account) return null

  const activeRoute = routes.find((r) => r.status === 'activa') ?? routes[0]

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Mapa de recolección"
        description={`Restaurantes del programa en ${cityName(
          account.cityId,
        )} y seguimiento del camión en ruta.`}
      />

      {activeRoute ? (
        <div className={utils.gridStats}>
          <StatCard
            label="Camión asignado"
            value={activeRoute.truck}
            hint={activeRoute.driver}
            icon={Truck}
            tone="blue"
          />
          <StatCard
            label="Zona de cobertura"
            value={activeRoute.name}
            hint={activeRoute.zone}
            icon={MapPin}
            tone="green"
          />
          <StatCard
            label="Próxima visita"
            value={formatDateLong(isoDaysFromNow(7))}
            hint="Estimada según la ruta actual"
            icon={Clock}
            tone="amber"
          />
        </div>
      ) : null}

      <Card>
        <CardHeader
          title="Seguimiento en vivo"
          subtitle="El camión avanza por la ruta en tiempo simulado"
        />
        <CardBody>
          {restaurants.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title="Sin cobertura todavía"
              description="Aún no hay restaurantes ni rutas registradas en tu ciudad."
            />
          ) : (
            <CollectionMap
              restaurants={restaurants}
              routes={routes}
              center={[account.lat, account.lng]}
              zoom={findCity(account.cityId)?.zoom ?? 12}
              height={480}
            />
          )}
        </CardBody>
      </Card>
    </div>
  )
}
