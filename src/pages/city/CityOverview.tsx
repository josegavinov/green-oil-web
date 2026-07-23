import { useMemo } from 'react'
import {
  Droplets,
  Gift,
  Leaf,
  Route as RouteIcon,
  Sparkles,
  Store,
  TreePine,
  Truck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '@/store/useApp'
import {
  allPickups,
  buildCityStats,
  monthlySeries,
  pickupLiters,
} from '@/store/selectors'
import { routesOf, ROUTE_STATUS_LABEL } from '@/data/routes'
import { cityName } from '@/data/cities'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { Badge } from '@/components/ui/Badge'
import { ProgressRing } from '@/components/ui/ProgressRing'
import { ButtonLink } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { LitersChart } from '@/components/charts/LitersChart'
import { PickupStatusBadge } from '@/components/pickups/PickupStatusBadge'
import {
  formatCo2,
  formatDateShort,
  formatLiters,
  formatNumber,
} from '@/lib/format'
import type { PickupWithOwner } from '@/store/selectors'
import utils from '@/styles/utils.module.css'

/** Meta anual del programa, en litros por ciudad. */
const PROGRAM_GOAL = 5000

export function CityOverview() {
  const { accounts, account } = useApp()

  const data = useMemo(() => {
    const cityId = account?.cityId
    const pickups = allPickups(accounts, cityId)
    return {
      stats: buildCityStats(accounts, cityId),
      series: monthlySeries(pickups),
      recent: pickups.slice(0, 8),
      routes: cityId ? routesOf(cityId) : [],
    }
  }, [accounts, account?.cityId])

  if (!account) return null

  const goalPercent = Math.min((data.stats.liters / PROGRAM_GOAL) * 100, 100)

  const columns: Column<PickupWithOwner>[] = [
    { key: 'name', header: 'Restaurante', render: (row) => row.accountName },
    { key: 'date', header: 'Fecha', render: (row) => formatDateShort(row.date) },
    {
      key: 'liters',
      header: 'Litros',
      numeric: true,
      render: (row) => formatLiters(pickupLiters(row)),
    },
    {
      key: 'status',
      header: 'Estado',
      render: (row) => <PickupStatusBadge status={row.status} />,
    },
  ]

  return (
    <div className={utils.stack}>
      <PageHeader
        title={`Panel de ${cityName(account.cityId)}`}
        description="Monitoreo del programa municipal de recolección de aceite vegetal usado."
      />

      {/* Aviso accionable: lo que está esperando una decisión del municipio */}
      {data.stats.pendingPickups > 0 || data.stats.pendingRedemptions > 0 ? (
        <Card padded>
          <div className={utils.row} style={{ justifyContent: 'space-between' }}>
            <div className={utils.row}>
              <Truck size={18} aria-hidden />
              <span style={{ fontSize: 'var(--text-sm)' }}>
                Tienes{' '}
                <strong>{formatNumber(data.stats.pendingPickups)}</strong>{' '}
                recolecciones por confirmar y{' '}
                <strong>{formatNumber(data.stats.pendingRedemptions)}</strong>{' '}
                canjes por entregar.
              </span>
            </div>
            <div className={utils.row}>
              <ButtonLink to="/municipio/recolecciones" size="sm" variant="soft">
                Ver recolecciones
              </ButtonLink>
              <ButtonLink to="/municipio/recompensas" size="sm" variant="soft">
                Ver canjes
              </ButtonLink>
            </div>
          </div>
        </Card>
      ) : null}

      <div className={utils.gridStats}>
        <StatCard
          label="Restaurantes adheridos"
          value={formatNumber(data.stats.restaurants)}
          hint={`${data.stats.activeRestaurants} con entregas confirmadas`}
          icon={Store}
          tone="green"
        />
        <StatCard
          label="Litros recolectados"
          value={formatNumber(data.stats.liters)}
          hint="Sólo recolecciones confirmadas"
          icon={Droplets}
          tone="blue"
        />
        <StatCard
          label="CO₂ evitado"
          value={formatCo2(data.stats.impact.co2Avoided)}
          hint="2,5 kg por litro"
          icon={Leaf}
          tone="teal"
        />
        <StatCard
          label="Puntos emitidos"
          value={formatNumber(data.stats.points)}
          hint="Compromiso en beneficios"
          icon={Sparkles}
          tone="violet"
        />
      </div>

      <div className={utils.split}>
        <Card>
          <CardHeader
            title="Recolección mensual"
            subtitle="Litros confirmados de todos los restaurantes de la ciudad"
          />
          <CardBody>
            <LitersChart data={data.series} height={310} variant="area" />
          </CardBody>
        </Card>

        <div className={utils.stack}>
          <Card>
            <CardHeader title="Meta del programa" />
            <CardBody>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 'var(--space-4)',
                  textAlign: 'center',
                }}
              >
                <ProgressRing percent={goalPercent} label="de la meta" />
                <p
                  style={{
                    fontSize: 'var(--text-sm)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {formatLiters(data.stats.liters)} de{' '}
                  {formatLiters(PROGRAM_GOAL)} anuales
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Impacto acumulado" />
            <CardBody>
              <div className={utils.stackTight}>
                <div className={utils.row}>
                  <Droplets size={17} aria-hidden />
                  <span style={{ fontSize: 'var(--text-sm)' }}>
                    <strong>
                      {formatNumber(data.stats.impact.waterProtected)} L
                    </strong>{' '}
                    de agua protegida
                  </span>
                </div>
                <div className={utils.row}>
                  <TreePine size={17} aria-hidden />
                  <span style={{ fontSize: 'var(--text-sm)' }}>
                    <strong>
                      {formatNumber(data.stats.impact.treesEquivalent)}
                    </strong>{' '}
                    árboles equivalentes
                  </span>
                </div>
                <div className={utils.row}>
                  <Gift size={17} aria-hidden />
                  <span style={{ fontSize: 'var(--text-sm)' }}>
                    <strong>
                      {formatNumber(data.stats.pendingRedemptions)}
                    </strong>{' '}
                    canjes por entregar
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      <div className={utils.split}>
        <Card>
          <CardHeader
            title="Actividad reciente"
            subtitle="Últimas solicitudes registradas en la ciudad"
            actions={
              <Link
                to="/municipio/recolecciones"
                style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}
              >
                Ver todas
              </Link>
            }
          />
          <CardBody flush>
            <DataTable
              columns={columns}
              rows={data.recent}
              rowKey={(row) => row.id}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Rutas de hoy" />
          <CardBody>
            <div className={utils.stackTight}>
              {data.routes.map((route) => (
                <div
                  key={route.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-3)',
                    justifyContent: 'space-between',
                  }}
                >
                  <div className={utils.row}>
                    <RouteIcon size={17} aria-hidden />
                    <div>
                      <p
                        style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}
                      >
                        {route.name}
                      </p>
                      <p
                        style={{
                          fontSize: 'var(--text-xs)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {route.stops} paradas · {route.truck}
                      </p>
                    </div>
                  </div>
                  <Badge
                    tone={
                      route.status === 'activa'
                        ? 'success'
                        : route.status === 'en_proceso'
                          ? 'info'
                          : route.status === 'programada'
                            ? 'warning'
                            : 'neutral'
                    }
                    dot
                  >
                    {ROUTE_STATUS_LABEL[route.status]}
                  </Badge>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
