import { useMemo, useState } from 'react'
import { CheckCircle2, ChevronRight, Truck } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { allPickups, type PickupWithOwner } from '@/store/selectors'
import { PICKUP_FLOW, PICKUP_STATUS_LABEL } from '@/store/app-context'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Field, SelectField } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { StatCard } from '@/components/ui/StatCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { PickupStatusBadge } from '@/components/pickups/PickupStatusBadge'
import { pointsForLiters } from '@/lib/impact'
import { formatDateShort, formatLiters, formatNumber } from '@/lib/format'
import type { PickupStatus } from '@/types'
import utils from '@/styles/utils.module.css'

type Filter = PickupStatus | 'todas'

export function CityPickups() {
  const { accounts, account, advancePickup, confirmPickup } = useApp()
  const { notify } = useToast()

  const [filter, setFilter] = useState<Filter>('todas')
  const [confirming, setConfirming] = useState<PickupWithOwner | null>(null)
  const [litersInput, setLitersInput] = useState('')
  const [error, setError] = useState<string | undefined>()

  const all = useMemo(
    () => allPickups(accounts, account?.cityId),
    [accounts, account?.cityId],
  )
  const rows = useMemo(
    () => (filter === 'todas' ? all : all.filter((p) => p.status === filter)),
    [all, filter],
  )

  if (!account) return null

  const pending = all.filter((p) => p.status !== 'recolectada')
  const collectedLiters = all.reduce((sum, p) => sum + (p.collectedLiters ?? 0), 0)

  const handleAdvance = (row: PickupWithOwner) => {
    const next = PICKUP_FLOW[PICKUP_FLOW.indexOf(row.status) + 1]
    if (!next) return
    advancePickup(row.accountId, row.id)
    notify(
      `${row.accountName}: solicitud marcada como "${PICKUP_STATUS_LABEL[next]}".`,
      'info',
    )
  }

  const openConfirm = (row: PickupWithOwner) => {
    setConfirming(row)
    // Prellenado con lo declarado; el municipio lo ajusta al peso real.
    setLitersInput(String(row.requestedLiters))
    setError(undefined)
  }

  const handleConfirm = () => {
    if (!confirming) return

    const liters = Number(litersInput)
    const result = confirmPickup(confirming.accountId, confirming.id, liters)

    if (!result.ok) {
      setError(result.error)
      return
    }

    notify(
      `Recolección confirmada: ${formatLiters(liters)} y ${formatNumber(
        pointsForLiters(liters),
      )} puntos acreditados a ${confirming.accountName}.`,
      'success',
    )
    setConfirming(null)
  }

  const previewPoints = Number(litersInput) > 0
    ? pointsForLiters(Number(litersInput))
    : 0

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
          <span style={{ color: 'var(--text-muted)' }}>—</span>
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
      render: (row) => {
        if (row.status === 'recolectada') return null

        // El último paso exige los litros pesados, así que abre el diálogo.
        if (row.status === 'en_ruta') {
          return (
            <Button
              size="sm"
              onClick={() => openConfirm(row)}
              icon={<CheckCircle2 size={15} />}
            >
              Confirmar
            </Button>
          )
        }

        return (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleAdvance(row)}
            icon={<ChevronRight size={15} />}
          >
            Avanzar
          </Button>
        )
      },
    },
  ]

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Recolecciones"
        description="Solicitudes de los restaurantes de tu ciudad. Los puntos se acreditan sólo cuando confirmas los litros pesados."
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
          hint="Aún sin confirmar"
          icon={Truck}
          tone="amber"
        />
        <StatCard
          label="Litros confirmados"
          value={formatNumber(collectedLiters)}
          hint="Sólo recolecciones cerradas"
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

      <Modal
        open={confirming !== null}
        onClose={() => setConfirming(null)}
        title="Confirmar recolección"
        subtitle={
          confirming
            ? `${confirming.accountName} · declaró ${formatLiters(
                confirming.requestedLiters,
              )}`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirming(null)}>
              Cancelar
            </Button>
            <Button onClick={handleConfirm} icon={<CheckCircle2 size={17} />}>
              Confirmar y acreditar
            </Button>
          </>
        }
      >
        <div className={utils.stackTight}>
          <Field
            label="Litros pesados"
            type="number"
            min={1}
            max={2000}
            step={1}
            inputMode="numeric"
            autoFocus
            hint="Ajusta la cifra al peso real. Es la que define los puntos."
            value={litersInput}
            error={error}
            onChange={(e) => {
              setLitersInput(e.target.value)
              setError(undefined)
            }}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 'var(--space-4)',
              background: 'var(--success-soft)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span
              style={{
                fontSize: 'var(--text-sm)',
                color: 'var(--text-secondary)',
              }}
            >
              Puntos a acreditar
            </span>
            <strong
              style={{
                fontSize: 'var(--text-xl)',
                color: 'var(--text-brand)',
              }}
            >
              +{formatNumber(previewPoints)}
            </strong>
          </div>
        </div>
      </Modal>
    </div>
  )
}
