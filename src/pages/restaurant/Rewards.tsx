import {
  Award,
  Gift,
  Leaf,
  Megaphone,
  ShoppingBasket,
  Sparkles,
  Ticket,
  Wrench,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { REWARDS } from '@/data/rewards'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { formatDateShort, formatNumber } from '@/lib/format'
import type { Redemption, Reward } from '@/types'
import utils from '@/styles/utils.module.css'
import styles from './Rewards.module.css'

const ICONS: Record<Reward['icon'], LucideIcon> = {
  ticket: Ticket,
  shopping: ShoppingBasket,
  award: Award,
  megaphone: Megaphone,
  wrench: Wrench,
  leaf: Leaf,
}

export function Rewards() {
  const { account, redeem } = useApp()
  const { notify } = useToast()

  if (!account) return null

  const handleRedeem = (reward: Reward) => {
    const result = redeem(reward.id)
    if (!result.ok) {
      notify(result.error ?? 'No se pudo canjear.', 'warning')
      return
    }
    notify(`Canjeaste "${reward.name}".`, 'success')
  }

  const history = account.redemptions.slice().reverse()

  const columns: Column<Redemption>[] = [
    { key: 'date', header: 'Fecha', render: (row) => formatDateShort(row.date) },
    { key: 'reward', header: 'Recompensa', render: (row) => row.rewardName },
    {
      key: 'points',
      header: 'Puntos',
      numeric: true,
      render: (row) => `−${formatNumber(row.points)}`,
    },
  ]

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Recompensas"
        description="Canjea los puntos que acumulaste entregando aceite usado."
      />

      <div className={styles.balance}>
        <span className={styles.balanceIcon}>
          <Sparkles size={24} aria-hidden />
        </span>
        <div>
          <p className={styles.balanceLabel}>Saldo disponible</p>
          <p className={styles.balanceValue}>
            {formatNumber(account.points)} puntos
          </p>
        </div>
      </div>

      <Card>
        <CardHeader
          title="Catálogo"
          subtitle="Beneficios ofrecidos por el municipio y sus aliados"
        />
        <CardBody>
          <div className={styles.catalog}>
            {REWARDS.map((reward) => {
              const Icon = ICONS[reward.icon]
              const affordable = account.points >= reward.cost
              const progress = Math.min(
                (account.points / reward.cost) * 100,
                100,
              )

              return (
                <article
                  key={reward.id}
                  className={`${styles.reward} ${
                    affordable ? '' : styles.rewardLocked
                  }`}
                >
                  <div className={styles.rewardTop}>
                    <span className={styles.rewardIcon}>
                      <Icon size={21} aria-hidden />
                    </span>
                    {affordable ? (
                      <Badge tone="success">Disponible</Badge>
                    ) : (
                      <Badge tone="neutral">
                        Faltan {formatNumber(reward.cost - account.points)}
                      </Badge>
                    )}
                  </div>

                  <div>
                    <h3 className={styles.rewardName}>{reward.name}</h3>
                  </div>
                  <p className={styles.rewardDescription}>
                    {reward.description}
                  </p>

                  <div className={styles.rewardProgress}>
                    <div
                      className={styles.rewardProgressFill}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className={styles.rewardFooter}>
                    <span className={styles.rewardCost}>
                      {formatNumber(reward.cost)} pts
                    </span>
                    <Button
                      size="sm"
                      variant={affordable ? 'primary' : 'secondary'}
                      disabled={!affordable}
                      onClick={() => handleRedeem(reward)}
                    >
                      Canjear
                    </Button>
                  </div>
                </article>
              )
            })}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Historial de canjes"
          subtitle={`${history.length} canjes realizados`}
        />
        <CardBody flush>
          <DataTable
            columns={columns}
            rows={history}
            rowKey={(row) => row.id}
            empty={
              <EmptyState
                icon={Gift}
                title="Aún no canjeas recompensas"
                description="Cuando canjees un beneficio del catálogo aparecerá aquí con la fecha y los puntos usados."
              />
            }
          />
        </CardBody>
      </Card>
    </div>
  )
}
