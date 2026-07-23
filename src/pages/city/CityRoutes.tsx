import { useMemo } from 'react'
import { MapPin, Route as RouteIcon, Truck } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { routesOf, ROUTE_STATUS_LABEL } from '@/data/routes'
import { cityName } from '@/data/cities'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { StatCard } from '@/components/ui/StatCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/layout/PageHeader'
import { formatNumber } from '@/lib/format'
import type { Route } from '@/types'
import utils from '@/styles/utils.module.css'
import styles from './CityRoutes.module.css'

const TONES: Record<Route['status'], BadgeTone> = {
  activa: 'success',
  en_proceso: 'info',
  programada: 'warning',
  completada: 'neutral',
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
}

export function CityRoutes() {
  const { account } = useApp()

  const routes = useMemo(
    () => (account ? routesOf(account.cityId) : []),
    [account],
  )

  if (!account) return null

  const activas = routes.filter(
    (r) => r.status === 'activa' || r.status === 'en_proceso',
  )
  const totalStops = routes.reduce((sum, r) => sum + r.stops, 0)
  const totalLiters = routes.reduce((sum, r) => sum + r.litersCollected, 0)

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Rutas"
        description={`Planificación de los camiones recolectores por zona de ${cityName(
          account.cityId,
        )}.`}
      />

      <div className={utils.gridStats}>
        <StatCard
          label="Rutas en circulación"
          value={formatNumber(activas.length)}
          hint={`de ${routes.length} rutas programadas`}
          icon={RouteIcon}
          tone="green"
        />
        <StatCard
          label="Paradas planificadas"
          value={formatNumber(totalStops)}
          icon={MapPin}
          tone="blue"
        />
        <StatCard
          label="Litros en ruta"
          value={formatNumber(totalLiters)}
          hint="Recolectados en las rutas de hoy"
          icon={Truck}
          tone="amber"
        />
      </div>

      <Card>
        <CardHeader
          title="Detalle de rutas"
          subtitle="Estado, responsable y avance de cada recorrido"
        />
        <CardBody>
          {routes.length === 0 ? (
            <EmptyState
              icon={RouteIcon}
              title="Sin rutas configuradas"
              description="Esta ciudad todavía no tiene recorridos asignados."
            />
          ) : (
            <div className={styles.grid}>
              {routes.map((route) => (
                <article
                  key={route.id}
                  className={`${styles.route} ${styles[route.status]}`}
                >
                  <div className={styles.top}>
                    <div>
                      <h3 className={styles.name}>{route.name}</h3>
                      <p className={styles.zone}>{route.zone}</p>
                    </div>
                    <Badge tone={TONES[route.status]} dot>
                      {ROUTE_STATUS_LABEL[route.status]}
                    </Badge>
                  </div>

                  <div className={styles.driver}>
                    <span className={styles.avatar}>
                      {initials(route.driver)}
                    </span>
                    {route.driver}
                  </div>

                  <div className={styles.meta}>
                    <div>
                      <p className={styles.metaLabel}>Camión</p>
                      <p className={styles.metaValue}>{route.truck}</p>
                    </div>
                    <div>
                      <p className={styles.metaLabel}>Paradas</p>
                      <p className={styles.metaValue}>{route.stops}</p>
                    </div>
                    <div>
                      <p className={styles.metaLabel}>Litros</p>
                      <p className={styles.metaValue}>
                        {formatNumber(route.litersCollected)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
