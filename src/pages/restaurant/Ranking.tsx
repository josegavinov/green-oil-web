import { useMemo } from 'react'
import { Trophy } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { buildRanking } from '@/store/selectors'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { Badge } from '@/components/ui/Badge'
import { PageHeader } from '@/components/layout/PageHeader'
import { formatLiters, formatNumber } from '@/lib/format'
import utils from '@/styles/utils.module.css'
import styles from './Ranking.module.css'

const MEDALS = ['🥇', '🥈', '🥉']

export function Ranking() {
  const { accounts, account } = useApp()

  const ranking = useMemo(
    () => buildRanking(accounts, account?.id),
    [accounts, account?.id],
  )

  if (!account) return null

  const mine = ranking.find((entry) => entry.isCurrentUser)
  const leader = ranking[0]
  const gap = leader && mine ? leader.points - mine.points : 0

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Ranking"
        description="Posición de tu restaurante frente al resto del programa."
      />

      <div className={utils.gridStats}>
        <StatCard
          label="Tu posición"
          value={mine ? `#${mine.position}` : '—'}
          hint={`de ${ranking.length} restaurantes`}
          icon={Trophy}
          tone="amber"
        />
        <StatCard
          label="Tus puntos"
          value={formatNumber(account.points)}
          hint={mine ? `Nivel ${mine.level}` : undefined}
          icon={Trophy}
          tone="green"
        />
        <StatCard
          label="Diferencia con el líder"
          value={gap > 0 ? formatNumber(gap) : '¡Vas primero!'}
          hint={gap > 0 ? 'puntos para alcanzar el primer lugar' : undefined}
          icon={Trophy}
          tone="violet"
        />
      </div>

      <Card>
        <CardHeader
          title="Tabla general"
          subtitle="Ordenada por puntos acumulados"
        />
        <CardBody flush>
          <ol className={styles.list}>
            {ranking.map((entry) => (
              <li
                key={entry.accountId}
                className={`${styles.item} ${
                  entry.isCurrentUser ? styles.current : ''
                }`}
              >
                <span
                  className={`${styles.position} ${
                    entry.position <= 3 ? styles.medal : ''
                  }`}
                >
                  {entry.position <= 3
                    ? MEDALS[entry.position - 1]
                    : entry.position}
                </span>

                <div className={styles.info}>
                  <p className={styles.name}>
                    {entry.name}
                    {entry.isCurrentUser ? (
                      <>
                        {' '}
                        <Badge tone="brand">Tú</Badge>
                      </>
                    ) : null}
                  </p>
                  <p className={styles.meta}>
                    {formatLiters(entry.liters)} · Nivel {entry.level}
                  </p>
                </div>

                <div className={styles.points}>
                  <p className={styles.pointsValue}>
                    {formatNumber(entry.points)}
                  </p>
                  <p className={styles.pointsLabel}>puntos</p>
                </div>
              </li>
            ))}
          </ol>
        </CardBody>
      </Card>
    </div>
  )
}
