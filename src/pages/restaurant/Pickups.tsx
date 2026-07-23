import { useMemo, useState } from 'react'
import { Clock, Search, Trash2, Truck } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { sortedPickups } from '@/store/selectors'
import { PICKUP_STATUS_LABEL } from '@/store/app-context'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { StatCard } from '@/components/ui/StatCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { PickupForm } from '@/components/pickups/PickupForm'
import { PickupStatusBadge } from '@/components/pickups/PickupStatusBadge'
import { formatDateShort, formatLiters, formatNumber } from '@/lib/format'
import type { Pickup } from '@/types'
import utils from '@/styles/utils.module.css'

export function Pickups() {
  const { account, cancelPickup } = useApp()
  const { notify } = useToast()
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    if (!account) return []
    const all = sortedPickups(account.pickups)
    const term = query.trim().toLowerCase()
    if (!term) return all

    return all.filter((pickup) =>
      [
        formatDateShort(pickup.date),
        pickup.date,
        String(pickup.requestedLiters),
        String(pickup.collectedLiters ?? ''),
        String(pickup.points),
        PICKUP_STATUS_LABEL[pickup.status],
      ]
        .join(' ')
        .toLowerCase()
        .includes(term),
    )
  }, [account, query])

  if (!account) return null

  const pending = account.pickups.filter((p) => p.status !== 'recolectada')
  const pendingLiters = pending.reduce((sum, p) => sum + p.requestedLiters, 0)

  const handleCancel = (pickup: Pickup) => {
    const result = cancelPickup(pickup.id)
    if (!result.ok) {
      notify(result.error ?? 'No se pudo cancelar.', 'warning')
      return
    }
    notify('Solicitud cancelada.', 'info')
  }

  const columns: Column<Pickup>[] = [
    { key: 'date', header: 'Fecha', render: (row) => formatDateShort(row.date) },
    {
      key: 'requested',
      header: 'Declarados',
      numeric: true,
      render: (row) => formatLiters(row.requestedLiters),
    },
    {
      key: 'collected',
      header: 'Pesados',
      numeric: true,
      render: (row) =>
        row.collectedLiters === null ? (
          <span style={{ color: 'var(--text-muted)' }}>Por confirmar</span>
        ) : (
          <span style={{ color: 'var(--text)', fontWeight: 600 }}>
            {formatLiters(row.collectedLiters)}
          </span>
        ),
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
    {
      key: 'actions',
      header: '',
      render: (row) =>
        row.status === 'pendiente' || row.status === 'programada' ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCancel(row)}
            icon={<Trash2 size={15} />}
          >
            Cancelar
          </Button>
        ) : null,
    },
  ]

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Recolecciones"
        description="Solicita el retiro de tu aceite usado. Los puntos se acreditan cuando el municipio pesa y confirma la entrega."
      />

      <div className={utils.gridStats}>
        <StatCard
          label="Entregas confirmadas"
          value={formatNumber(
            account.pickups.filter((p) => p.status === 'recolectada').length,
          )}
          hint={`${formatLiters(account.liters)} acumulados`}
          icon={Truck}
          tone="green"
        />
        <StatCard
          label="Solicitudes en curso"
          value={formatNumber(pending.length)}
          hint={`${formatLiters(pendingLiters)} declarados, sin confirmar`}
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Puntos acreditados"
          value={formatNumber(account.lifetimePoints)}
          hint="Total histórico ganado"
          icon={Truck}
          tone="blue"
        />
      </div>

      <div className={utils.split}>
        <Card>
          <CardHeader
            title="Historial"
            subtitle={`${rows.length} de ${account.pickups.length} entregas`}
            actions={
              <div style={{ width: 220 }}>
                <Field
                  label="Buscar en el historial"
                  hideLabel
                  placeholder="Buscar…"
                  leadingIcon={<Search size={16} />}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            }
          />
          <CardBody flush>
            <DataTable
              columns={columns}
              rows={rows}
              rowKey={(row) => row.id}
              empty={
                <EmptyState
                  icon={Truck}
                  title={
                    query ? 'Sin resultados' : 'Todavía no registras entregas'
                  }
                  description={
                    query
                      ? 'Prueba con otra fecha, cantidad o estado.'
                      : 'Usa el formulario para solicitar tu primera recolección.'
                  }
                />
              }
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Nueva solicitud"
            subtitle="10 puntos por cada litro recolectado"
          />
          <CardBody>
            <PickupForm />
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
