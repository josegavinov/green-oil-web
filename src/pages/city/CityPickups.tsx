import { useMemo, useState } from 'react'
import { ChevronRight, Truck } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { allPickups, type PickupWithOwner } from '@/store/selectors'
import { PICKUP_FLOW, PICKUP_STATUS_LABEL } from '@/store/app-context'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SelectField } from '@/components/ui/Field'
import { StatCard } from '@/components/ui/StatCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { PickupStatusBadge } from '@/components/pickups/PickupStatusBadge'
import { formatDateShort, formatLiters, formatNumber } from '@/lib/format'
import type { PickupStatus } from '@/types'
import utils from '@/styles/utils.module.css'

type Filter = PickupStatus | 'todas'

export function CityPickups() {
  const { accounts, advancePickup } = useApp()
  const { notify } = useToast()
  const [filter, setFilter] = useState<Filter>('todas')

  const all = useMemo(() => allPickups(accounts), [accounts])
  const rows = useMemo(
    () => (filter === 'todas' ? all : all.filter((p) => p.status === filter)),
    [all, filter],
  )

  const pending = all.filter((p) => p.status !== 'recolectada')
  const totalLiters = all.reduce((sum, p) => sum + p.liters, 0)

  const handleAdvance = (row: PickupWithOwner) => {
    const next = PICKUP_FLOW[PICKUP_FLOW.indexOf(row.status) + 1]
    if (!next) return
    advancePickup(row.accountId, row.id)
    notify(
      `${row.accountName}: solicitud marcada como "${PICKUP_STATUS_LABEL[next]}".`,
      'success',
    )
  }

  const columns: Column<PickupWithOwner>[] = [
    {
      key: 'name',
      header: 'Restaurante',
      render: (row) => (
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>
          {row.accountName}
        </span>
      ),
    },
    { key: 'date', header: 'Fecha', render: (row) => formatDateShort(row.date) },
    {
      key: 'liters',
      header: 'Litros',
      numeric: true,
      render: (row) => formatLiters(row.liters),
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
        row.status === 'recolectada' ? null : (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleAdvance(row)}
            icon={<ChevronRight size={15} />}
          >
            Avanzar
          </Button>
        ),
    },
  ]

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Recolecciones"
        description="Solicitudes de todos los restaurantes del programa. Avanza el estado a medida que el camión completa la ruta."
      />

      <div className={utils.gridStats}>
        <StatCard
          label="Solicitudes totales"
          value={formatNumber(all.length)}
          icon={Truck}
          tone="green"
        />
        <StatCard
          label="Pendientes de atender"
          value={formatNumber(pending.length)}
          hint="No marcadas como recolectadas"
          icon={Truck}
          tone="amber"
        />
        <StatCard
          label="Litros solicitados"
          value={formatNumber(totalLiters)}
          icon={Truck}
          tone="blue"
        />
      </div>

      <Card>
        <CardHeader
          title="Bandeja de solicitudes"
          subtitle={`${rows.length} solicitudes visibles`}
          actions={
            <div style={{ width: 200 }}>
              <SelectField
                label="Filtrar por estado"
                value={filter}
                onChange={(e) => setFilter(e.target.value as Filter)}
              >
                <option value="todas">Todos los estados</option>
                {PICKUP_FLOW.map((status) => (
                  <option key={status} value={status}>
                    {PICKUP_STATUS_LABEL[status]}
                  </option>
                ))}
              </SelectField>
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
                title="Sin solicitudes en este estado"
                description="Cambia el filtro para ver otras solicitudes del programa."
              />
            }
          />
        </CardBody>
      </Card>
    </div>
  )
}
