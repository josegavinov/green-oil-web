import { useMemo, useState } from 'react'
import { Gift, PackageCheck } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { allRedemptions, type RedemptionWithOwner } from '@/store/selectors'
import { REDEMPTION_STATUS_LABEL } from '@/store/app-context'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { SelectField } from '@/components/ui/Field'
import { StatCard } from '@/components/ui/StatCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { formatDateShort, formatNumber } from '@/lib/format'
import type { RedemptionStatus } from '@/types'
import utils from '@/styles/utils.module.css'

type Filter = RedemptionStatus | 'todos'

export function CityRewards() {
  const { accounts, account, deliverRedemption } = useApp()
  const { notify } = useToast()
  const [filter, setFilter] = useState<Filter>('solicitado')

  const all = useMemo(
    () => allRedemptions(accounts, account?.cityId),
    [accounts, account?.cityId],
  )
  const rows = useMemo(
    () => (filter === 'todos' ? all : all.filter((r) => r.status === filter)),
    [all, filter],
  )

  if (!account) return null

  const pending = all.filter((r) => r.status === 'solicitado')
  const committedPoints = pending.reduce((sum, r) => sum + r.points, 0)

  const handleDeliver = (row: RedemptionWithOwner) => {
    deliverRedemption(row.accountId, row.id)
    notify(`Entrega registrada: "${row.rewardName}" a ${row.accountName}.`, 'success')
  }

  const columns: Column<RedemptionWithOwner>[] = [
    {
      key: 'name',
      header: 'Restaurante',
      render: (row) => (
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>
          {row.accountName}
        </span>
      ),
    },
    { key: 'reward', header: 'Recompensa', render: (row) => row.rewardName },
    {
      key: 'date',
      header: 'Solicitado',
      render: (row) => formatDateShort(row.date),
    },
    {
      key: 'points',
      header: 'Puntos',
      numeric: true,
      render: (row) => formatNumber(row.points),
    },
    {
      key: 'status',
      header: 'Estado',
      render: (row) => (
        <Badge tone={row.status === 'entregado' ? 'success' : 'warning'} dot>
          {REDEMPTION_STATUS_LABEL[row.status]}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (row) =>
        row.status === 'entregado' ? (
          <span
            style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}
          >
            {row.deliveredAt ? formatDateShort(row.deliveredAt) : null}
          </span>
        ) : (
          <Button
            size="sm"
            onClick={() => handleDeliver(row)}
            icon={<PackageCheck size={15} />}
          >
            Marcar entregada
          </Button>
        ),
    },
  ]

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Recompensas"
        description="Canjes solicitados por los restaurantes de tu ciudad. Márcalos como entregados cuando el beneficio llegue a manos del restaurante."
      />

      <div className={utils.gridStats}>
        <StatCard
          label="Canjes por entregar"
          value={formatNumber(pending.length)}
          hint="Ya descontados al restaurante"
          icon={Gift}
          tone="amber"
        />
        <StatCard
          label="Puntos comprometidos"
          value={formatNumber(committedPoints)}
          hint="Valor de lo pendiente de entrega"
          icon={Gift}
          tone="violet"
        />
        <StatCard
          label="Canjes históricos"
          value={formatNumber(all.length)}
          icon={Gift}
          tone="green"
        />
      </div>

      <Card>
        <CardHeader
          title="Bandeja de canjes"
          subtitle={`${rows.length} canjes visibles`}
          actions={
            <div style={{ width: 200 }}>
              <SelectField
                label="Filtrar por estado"
                value={filter}
                onChange={(e) => setFilter(e.target.value as Filter)}
              >
                <option value="solicitado">Por entregar</option>
                <option value="entregado">Entregados</option>
                <option value="todos">Todos</option>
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
                icon={Gift}
                title={
                  filter === 'solicitado'
                    ? 'No hay canjes por entregar'
                    : 'Sin canjes en este estado'
                }
                description="Cuando un restaurante canjee una recompensa aparecerá aquí para que confirmes la entrega."
              />
            }
          />
        </CardBody>
      </Card>
    </div>
  )
}
