import { useMemo, useState } from 'react'
import { Search, Store } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { buildRanking } from '@/store/selectors'
import { cityName } from '@/data/cities'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { formatLiters, formatNumber } from '@/lib/format'
import type { RankingEntry } from '@/types'
import utils from '@/styles/utils.module.css'

export function CityRestaurants() {
  const { accounts, account } = useApp()
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    const ranking = buildRanking(accounts, account?.cityId)
    const term = query.trim().toLowerCase()
    if (!term) return ranking
    return ranking.filter((entry) => entry.name.toLowerCase().includes(term))
  }, [accounts, account?.cityId, query])

  const columns: Column<RankingEntry>[] = [
    {
      key: 'position',
      header: '#',
      render: (row) => row.position,
    },
    {
      key: 'name',
      header: 'Restaurante',
      render: (row) => (
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>
          {row.name}
        </span>
      ),
    },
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
      render: (row) => formatNumber(row.points),
    },
    {
      key: 'level',
      header: 'Nivel',
      render: (row) => <Badge tone="neutral">{row.level}</Badge>,
    },
  ]

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Restaurantes"
        description={`Padrón de establecimientos adheridos al programa en ${cityName(
          account?.cityId ?? '',
        )}.`}
      />

      <Card>
        <CardHeader
          title="Padrón"
          subtitle={`${rows.length} establecimientos`}
          actions={
            <div style={{ width: 240 }}>
              <Field
                label="Buscar restaurante"
                hideLabel
                placeholder="Buscar por nombre…"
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
            rowKey={(row) => row.accountId}
            empty={
              <EmptyState
                icon={Store}
                title="Sin resultados"
                description="No encontramos restaurantes con ese nombre."
              />
            }
          />
        </CardBody>
      </Card>
    </div>
  )
}
