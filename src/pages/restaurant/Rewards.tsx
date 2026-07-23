import {
  Award,
  Gift,
  Leaf,
  Lock,
  Megaphone,
  ShoppingBasket,
  Sparkles,
  Ticket,
  Wrench,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { REDEMPTION_STATUS_LABEL } from '@/store/app-context'
import { REWARDS } from '@/data/rewards'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/layout/PageHeader'
import { CertificateList } from '@/components/certificates/CertificateList'
import { levelForPoints, meetsLevel } from '@/lib/impact'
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

  // El nivel se calcula sobre los puntos históricos: canjear no degrada.
  const level = levelForPoints(account.lifetimePoints)

  const handleRedeem = (reward: Reward) => {
    const result = redeem(reward.id)
    if (!result.ok) {
      notify(result.error ?? 'No se pudo canjear.', 'warning')
      return
    }
    notify(
      `Canjeaste "${reward.name}". El municipio confirmará la entrega.`,
      'success',
    )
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
    {
      key: 'status',
      header: 'Entrega',
      render: (row) => (
        <Badge tone={row.status === 'entregado' ? 'success' : 'warning'} dot>
          {REDEMPTION_STATUS_LABEL[row.status]}
        </Badge>
      ),
    },
  ]

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Recompensas"
        description="Canjea los puntos que acumulaste entregando aceite usado. El municipio confirma cada entrega."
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
        <div className={styles.balanceLevel}>
          <p className={styles.balanceLabel}>Nivel</p>
          <p className={styles.balanceLevelValue}>{level}</p>
        </div>
      </div>

      <Card>
        <CardHeader
          title="Tus certificados"
          subtitle="Cada nivel alcanzado emite un certificado que puedes imprimir"
        />
        <CardBody>
          <CertificateList account={account} />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Catálogo"
          subtitle="Cada recompensa exige puntos suficientes y un nivel mínimo"
        />
        <CardBody>
          <div className={styles.catalog}>
            {REWARDS.map((reward) => {
              const Icon = ICONS[reward.icon]
              const hasLevel = meetsLevel(level, reward.minLevel)
              const hasPoints = account.points >= reward.cost
              const available = hasLevel && hasPoints
              const progress = Math.min(
                (account.points / reward.cost) * 100,
                100,
              )

              return (
                <article
                  key={reward.id}
                  className={`${styles.reward} ${
                    available ? '' : styles.rewardLocked
                  }`}
                >
                  <div className={styles.rewardTop}>
                    <span className={styles.rewardIcon}>
                      <Icon size={21} aria-hidden />
                    </span>
                    {!hasLevel ? (
                      <Badge tone="neutral">
                        <Lock size={11} aria-hidden /> Nivel {reward.minLevel}
                      </Badge>
                    ) : available ? (
                      <Badge tone="success">Disponible</Badge>
                    ) : (
                      <Badge tone="neutral">
                        Faltan {formatNumber(reward.cost - account.points)}
                      </Badge>
                    )}
                  </div>

                  <h3 className={styles.rewardName}>{reward.name}</h3>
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
                      <span className={styles.rewardLevel}>
                        · {reward.minLevel}
                      </span>
                    </span>
                    <Button
                      size="sm"
                      variant={available ? 'primary' : 'secondary'}
                      disabled={!available}
                      onClick={() => handleRedeem(reward)}
                      title={
                        !hasLevel
                          ? `Necesitas nivel ${reward.minLevel}`
                          : undefined
                      }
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
                description="Cuando canjees un beneficio del catálogo aparecerá aquí, junto con el estado de su entrega."
              />
            }
          />
        </CardBody>
      </Card>
    </div>
  )
}
