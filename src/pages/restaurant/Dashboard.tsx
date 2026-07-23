import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  CalendarClock,
  Clock,
  Droplets,
  Leaf,
  Sparkles,
  TreePine,
  Truck,
} from 'lucide-react'
import { useApp } from '@/store/useApp'
import { monthlySeries, sortedPickups } from '@/store/selectors'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { ProgressRing } from '@/components/ui/ProgressRing'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { PickupForm } from '@/components/pickups/PickupForm'
import { PickupStatusBadge } from '@/components/pickups/PickupStatusBadge'
import { LitersChart } from '@/components/charts/LitersChart'
import {
  MONTHLY_GOAL_LITERS,
  goalProgress,
  impactFor,
  levelForPoints,
  levelProgress,
} from '@/lib/impact'
import {
  formatCo2,
  formatDateLong,
  formatDateShort,
  formatLiters,
  formatNumber,
  isoDaysFromNow,
} from '@/lib/format'
import type { Pickup } from '@/types'
import utils from '@/styles/utils.module.css'
import styles from './Dashboard.module.css'

export function Dashboard() {
  const { account } = useApp()

  const data = useMemo(() => {
    if (!account) return null
    return {
      series: monthlySeries(account.pickups),
      recent: sortedPickups(account.pickups).slice(0, 5),
      impact: impactFor(account.liters),
      // El nivel depende de los puntos históricos, no del saldo.
      level: levelProgress(account.lifetimePoints),
      goal: goalProgress(account.liters),
      pending: account.pickups.filter((p) => p.status !== 'recolectada'),
    }
  }, [account])

  if (!account || !data) return null

  const columns: Column<Pickup>[] = [
    { key: 'date', header: 'Fecha', render: (row) => formatDateShort(row.date) },
    {
      key: 'liters',
      header: 'Litros',
      numeric: true,
      render: (row) =>
        row.collectedLiters === null
          ? `${formatLiters(row.requestedLiters)} (declarados)`
          : formatLiters(row.collectedLiters),
    },
    {
      key: 'points',
      header: 'Puntos',
      numeric: true,
      render: (row) =>
        row.points > 0 ? (
          `+${formatNumber(row.points)}`
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>—</span>
        ),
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
        title={`Hola, ${account.name}`}
        description="Este es el resumen de tu actividad en el programa GreenOil."
        actions={
          <ButtonLink to="/app/recolecciones" icon={<Truck size={17} />}>
            Solicitar recolección
          </ButtonLink>
        }
      />

      <div className={utils.gridStats}>
        <StatCard
          label="Puntos disponibles"
          value={formatNumber(account.points)}
          hint={`Nivel ${levelForPoints(account.lifetimePoints)}`}
          icon={Sparkles}
          tone="green"
        />
        <StatCard
          label="Litros reciclados"
          value={formatNumber(account.liters)}
          hint="Confirmados por el municipio"
          icon={Droplets}
          tone="blue"
        />
        <StatCard
          label="Solicitudes en curso"
          value={formatNumber(data.pending.length)}
          hint="A la espera de confirmación"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Nivel actual"
          value={data.level.current}
          hint={
            data.level.next
              ? `Faltan ${formatNumber(data.level.pointsToNext)} pts para ${data.level.next}`
              : 'Nivel máximo alcanzado'
          }
          icon={Award}
          tone="violet"
        />
      </div>

      <div className={utils.split}>
        <Card>
          <CardHeader
            title="Litros reciclados por mes"
            subtitle="Sólo recolecciones confirmadas, últimos 7 meses"
          />
          <CardBody>
            <LitersChart data={data.series} height={300} />
          </CardBody>
        </Card>

        <div className={utils.stack}>
          <Card>
            <CardHeader title="Meta mensual" />
            <CardBody>
              <div className={styles.goal}>
                <ProgressRing
                  percent={data.goal}
                  label="de la meta"
                  size={140}
                />
                <p className={styles.goalMeta}>
                  {formatLiters(account.liters)} de{' '}
                  {formatLiters(MONTHLY_GOAL_LITERS)} acumulados
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Progreso de nivel" />
            <CardBody>
              <div className={styles.levelRow}>
                <span className={styles.levelCurrent}>
                  {data.level.current}
                </span>
                <span className={styles.levelNext}>
                  {data.level.next ?? 'Máximo'}
                </span>
              </div>
              <div className={styles.levelBar}>
                <div
                  className={styles.levelFill}
                  style={{ width: `${data.level.percent}%` }}
                />
              </div>
              <p className={styles.levelHint}>
                {data.level.next
                  ? `Te faltan ${formatNumber(data.level.pointsToNext)} puntos para ${data.level.next}, que desbloquea nuevas recompensas.`
                  : 'Alcanzaste el nivel más alto del programa.'}
              </p>
            </CardBody>
          </Card>
        </div>
      </div>

      <div className={utils.split}>
        <Card>
          <CardHeader
            title="Últimas recolecciones"
            subtitle="Las cinco entregas más recientes"
            actions={
              <Link
                to="/app/recolecciones"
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
              empty={
                <EmptyState
                  icon={Truck}
                  title="Todavía no registras entregas"
                  description="Cuando solicites tu primera recolección aparecerá aquí, y sumarás puntos al confirmarse."
                  action={
                    <ButtonLink to="/app/recolecciones" size="sm">
                      Solicitar recolección
                    </ButtonLink>
                  }
                />
              }
            />
          </CardBody>
        </Card>

        <div className={utils.stack}>
          <Card>
            <CardHeader title="Solicitar recolección" />
            <CardBody>
              <PickupForm />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Tu impacto ambiental" />
            <CardBody>
              <div className={styles.impactList}>
                <div className={styles.impactItem}>
                  <span
                    className={styles.impactIcon}
                    style={{
                      background: 'var(--accent-blue-soft)',
                      color: 'var(--accent-blue)',
                    }}
                  >
                    <Droplets size={19} aria-hidden />
                  </span>
                  <div>
                    <p className={styles.impactValue}>
                      {formatNumber(data.impact.waterProtected)} L
                    </p>
                    <p className={styles.impactLabel}>Agua protegida</p>
                  </div>
                </div>

                <div className={styles.impactItem}>
                  <span
                    className={styles.impactIcon}
                    style={{
                      background: 'var(--success-soft)',
                      color: 'var(--success)',
                    }}
                  >
                    <TreePine size={19} aria-hidden />
                  </span>
                  <div>
                    <p className={styles.impactValue}>
                      {formatNumber(data.impact.treesEquivalent)}
                    </p>
                    <p className={styles.impactLabel}>Árboles equivalentes</p>
                  </div>
                </div>

                <div className={styles.impactItem}>
                  <span
                    className={styles.impactIcon}
                    style={{
                      background: 'var(--accent-teal-soft)',
                      color: 'var(--accent-teal)',
                    }}
                  >
                    <Leaf size={19} aria-hidden />
                  </span>
                  <div>
                    <p className={styles.impactValue}>
                      {formatCo2(data.impact.co2Avoided)}
                    </p>
                    <p className={styles.impactLabel}>CO₂ evitado</p>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card padded>
            <div className={styles.nextPickup}>
              <span className={styles.nextPickupIcon}>
                <CalendarClock size={20} aria-hidden />
              </span>
              <div>
                <p className={styles.nextPickupLabel}>Próxima ruta en tu zona</p>
                <p className={styles.nextPickupValue}>
                  {formatDateLong(isoDaysFromNow(7))}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
