import { useMemo } from 'react'
import { Clock, MapPin, Truck } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { restaurantsOf } from '@/store/selectors'
import { ROUTES } from '@/data/routes'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { CollectionMap } from '@/components/map/CollectionMap'
import { formatDateLong, isoDaysFromNow } from '@/lib/format'
import utils from '@/styles/utils.module.css'

export function RestaurantMap() {
  const { accounts, account } = useApp()
  const restaurants = useMemo(() => restaurantsOf(accounts), [accounts])

  if (!account) return null

  const activeRoute = ROUTES.find((r) => r.status === 'activa') ?? ROUTES[0]

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Mapa de recolección"
        description="Ubicación de los restaurantes del programa y seguimiento del camión en ruta."
      />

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

      <Card>
        <CardHeader
          title="Seguimiento en vivo"
          subtitle="El camión avanza por la ruta en tiempo simulado"
        />
        <CardBody>
          <CollectionMap
            restaurants={restaurants}
            routes={ROUTES}
            center={[account.lat, account.lng]}
            zoom={12}
            height={480}
          />
        </CardBody>
      </Card>
    </div>
  )
}
