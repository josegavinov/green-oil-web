import { useMemo } from 'react'
import { MapPin, Route as RouteIcon, Store } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { restaurantsOf } from '@/store/selectors'
import { routesOf } from '@/data/routes'
import { cityCenter, cityName, findCity } from '@/data/cities'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { CollectionMap } from '@/components/map/CollectionMap'
import { formatNumber } from '@/lib/format'
import utils from '@/styles/utils.module.css'

export function CityMap() {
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

  const stops = routes.reduce((sum, r) => sum + r.stops, 0)

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Mapa de cobertura"
        description={`Distribución de los restaurantes adheridos en ${cityName(
          account.cityId,
        )} y trazado de las rutas de recolección.`}
      />

      <div className={utils.gridStats}>
        <StatCard
          label="Puntos de recolección"
          value={formatNumber(restaurants.length)}
          icon={Store}
          tone="green"
        />
        <StatCard
          label="Rutas trazadas"
          value={formatNumber(routes.length)}
          icon={RouteIcon}
          tone="blue"
        />
        <StatCard
          label="Paradas totales"
          value={formatNumber(stops)}
          icon={MapPin}
          tone="amber"
        />
      </div>

      <Card>
        <CardHeader
          title="Cobertura del programa"
          subtitle="Cada marcador es un establecimiento adherido"
        />
        <CardBody>
          <CollectionMap
            restaurants={restaurants}
            routes={routes}
            center={cityCenter(account.cityId)}
            zoom={findCity(account.cityId)?.zoom ?? 12}
            height={520}
          />
        </CardBody>
      </Card>
    </div>
  )
}
