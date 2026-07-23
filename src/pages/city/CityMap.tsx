import { useMemo } from 'react'
import { MapPin, Route as RouteIcon, Store } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { restaurantsOf } from '@/store/selectors'
import { ROUTES } from '@/data/routes'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { CollectionMap } from '@/components/map/CollectionMap'
import { formatNumber } from '@/lib/format'
import utils from '@/styles/utils.module.css'

export function CityMap() {
  const { accounts } = useApp()
  const restaurants = useMemo(() => restaurantsOf(accounts), [accounts])

  const stops = ROUTES.reduce((sum, r) => sum + r.stops, 0)

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Mapa de cobertura"
        description="Distribución geográfica de los restaurantes adheridos y trazado de las rutas de recolección."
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
          value={formatNumber(ROUTES.length)}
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
            routes={ROUTES}
            zoom={12}
            height={520}
          />
        </CardBody>
      </Card>
    </div>
  )
}
