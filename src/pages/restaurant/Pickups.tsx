import { useMemo, useState } from 'react'
import { Search, Trash2, Truck } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { sortedPickups } from '@/store/selectors'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { StatCard } from '@/components/ui/StatCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { PickupForm } from '@/components/pickups/PickupForm'
import { PickupStatusBadge } from '@/components/pickups/PickupStatusBadge'
import { PICKUP_STATUS_LABEL } from '@/store/app-context'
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
        String(pickup.liters),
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

  const handleCancel = (pickup: Pickup) => {
    cancelPickup(pickup.id)
    notify(
      `Solicitud cancelada. Se descontaron ${formatNumber(pickup.points)} puntos.`,
      'info',
    )
  }

  const columns: Column<Pickup>[] = [
    { key: 'date', header: 'Fecha', render: (row) => formatDateShort(row.date) },
    {
      key: 'liters',
      header: 'Litros',
      numeric: true,
      render: (row) => formatLiters(row.liters),
    },
    {
      key: 'points',
      header: 'Puntos',
      numeric: true,
      render: (row) => `+${formatNumber(row.points)}`,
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
        row.status === 'pendiente' ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCancel(row)}
            icon={<Trash2 size={15} />}
            aria-label="Cancelar solicitud"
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
        description="Solicita el retiro de tu aceite usado y sigue el estado de cada entrega."
      />

      <div className={utils.gridStats}>
        <StatCard
          label="Entregas totales"
          value={formatNumber(account.pickups.length)}
          icon={Truck}
          tone="green"
        />
        <StatCard
          label="Litros acumulados"
          value={formatNumber(account.liters)}
          icon={Truck}
          tone="blue"
        />
        <StatCard
          label="Solicitudes en curso"
          value={formatNumber(pending.length)}
          hint="Pendientes, programadas o en ruta"
          icon={Truck}
          tone="amber"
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
                    query
                      ? 'Sin resultados'
                      : 'Todavía no registras entregas'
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
            subtitle="10 puntos por cada litro entregado"
          />
          <CardBody>
            <PickupForm />
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
