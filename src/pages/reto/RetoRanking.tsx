import { useMemo, useState } from 'react'
import {
  CloudOff,
  Droplets,
  Leaf,
  RefreshCw,
  Ticket,
  Truck,
  UserPlus,
  Users,
} from 'lucide-react'
import { useRetoData } from '@/store/useRetoData'
import {
  buildRetoRanking,
  readLocalParticipant,
  retoDays,
} from '@/lib/reto'
import {
  RETO_PODIUM_PRIZES,
  RETO_RAFFLE,
  raffleTickets,
} from '@/data/reto-prizes'
import { impactFor } from '@/lib/impact'
import { formatCo2, formatDateShort, formatLiters, formatNumber } from '@/lib/format'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { QrCode } from '@/components/ui/QrCode'
import { StatCard } from '@/components/ui/StatCard'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { RetoLayout } from './RetoLayout'
import utils from '@/styles/utils.module.css'
import styles from './RetoRanking.module.css'

const MEDALS = ['🥇', '🥈', '🥉']

/**
 * Ranking público y en vivo del Reto Ciudadano. Es la pantalla que
 * se proyecta en la feria y la que cada participante puede abrir
 * desde su teléfono para ver su posición.
 */
export function RetoRanking() {
  const { participants, deliveries, status, refresh } = useRetoData()
  const [day, setDay] = useState<string | null>(null)

  // Quién se inscribió desde este dispositivo, para resaltarlo.
  const currentId = useMemo(() => readLocalParticipant()?.id ?? null, [])

  const days = useMemo(() => retoDays(deliveries), [deliveries])

  const ranking = useMemo(
    () =>
      buildRetoRanking(participants, deliveries, {
        day: day ?? undefined,
        currentId,
      }),
    [participants, deliveries, day, currentId],
  )

  const totalLiters = ranking.reduce((sum, entry) => sum + entry.liters, 0)
  const totalDeliveries = ranking.reduce((sum, e) => sum + e.deliveries, 0)
  const impact = impactFor(totalLiters)
  const mine = ranking.find((entry) => entry.isCurrentUser)

  return (
    <RetoLayout
      actions={
        <ButtonLink to="/reto/registro" size="sm" icon={<UserPlus size={16} />}>
          Participar
        </ButtonLink>
      }
    >
      <div className={utils.stack}>
        <div className={styles.hero}>
          <div className={styles.heroText}>
            <h1 className={styles.title}>Reto Ciudadano GreenOil</h1>
            <p className={styles.subtitle}>
              Trae tu aceite usado en una botella cerrada al stand de GreenOil,
              acumula 10 puntos por litro y sube en el ranking de tu ciudad.
            </p>
            <div className={styles.heroActions}>
              <span className={styles.live}>
                <span className={styles.liveDot} aria-hidden />
                {mine
                  ? `Vas #${mine.position} con ${raffleTickets(mine.points)} ${
                      raffleTickets(mine.points) === 1 ? 'boleto' : 'boletos'
                    } del sorteo · se actualiza solo`
                  : 'Ranking en vivo · se actualiza solo'}
              </span>
              <Button
                variant="ghost"
                size="sm"
                icon={<RefreshCw size={15} />}
                onClick={() => void refresh()}
              >
                Actualizar
              </Button>
            </div>
          </div>

          {/* Para la pantalla proyectada en el stand: quien pasa por la
              feria escanea y cae directo en la inscripción. En teléfonos
              se oculta: ahí basta el botón "Participar". */}
          <div className={styles.heroQr}>
            <QrCode
              value={`${window.location.origin}/reto/registro`}
              size={132}
            />
            <p className={styles.heroQrLabel}>Escanea y participa</p>
          </div>
        </div>

        {status === 'unconfigured' ? (
          <Card padded>
            <EmptyState
              icon={CloudOff}
              title="El Reto Ciudadano aún no está conectado"
              description="Falta configurar la base de datos compartida (Supabase). Revisa docs/reto-ciudadano.md para activarlo."
            />
          </Card>
        ) : status === 'error' ? (
          <Card padded>
            <EmptyState
              icon={CloudOff}
              title="No pudimos cargar el ranking"
              description="Revisa tu conexión a internet e intenta nuevamente."
              action={
                <Button onClick={() => void refresh()} variant="secondary">
                  Reintentar
                </Button>
              }
            />
          </Card>
        ) : (
          <>
            <div className={utils.gridStats}>
              <StatCard
                label="Participantes"
                value={formatNumber(participants.length)}
                hint="vecinos inscritos en el Reto"
                icon={Users}
                tone="green"
              />
              <StatCard
                label="Aceite recolectado"
                value={formatLiters(totalLiters)}
                hint={day ? 'en el día seleccionado' : 'total del Reto'}
                icon={Droplets}
                tone="blue"
              />
              <StatCard
                label="Entregas"
                value={formatNumber(totalDeliveries)}
                hint="botellas recibidas en el stand"
                icon={Truck}
                tone="amber"
              />
              <StatCard
                label="CO₂ evitado"
                value={formatCo2(impact.co2Avoided)}
                hint={`${formatNumber(impact.waterProtected)} L de agua protegida`}
                icon={Leaf}
                tone="teal"
              />
            </div>

            <Card>
              <CardHeader
                title="¿Qué ganas por participar?"
                subtitle="Premios del Reto al cierre de la feria"
              />
              <CardBody flush>
                <div className={styles.prizeGrid}>
                  {RETO_PODIUM_PRIZES.map((prize) => (
                    <div key={prize.position} className={styles.prize}>
                      <span className={styles.prizeMedal} aria-hidden>
                        {MEDALS[prize.position - 1]}
                      </span>
                      <span className={styles.prizeName}>{prize.name}</span>
                      <span className={styles.prizeDesc}>
                        {prize.description}
                      </span>
                    </div>
                  ))}
                </div>
                <p className={styles.raffle}>
                  <Ticket size={18} className={styles.raffleIcon} aria-hidden />
                  <span>
                    Y aunque no llegues al podio: cada{' '}
                    <strong>
                      {RETO_RAFFLE.pointsPerTicket} puntos = 1 boleto
                    </strong>{' '}
                    para el sorteo de {RETO_RAFFLE.prize} entre todos los
                    participantes.
                  </span>
                </p>
              </CardBody>
            </Card>

            {days.length > 1 ? (
              <div className={styles.dayTabs} role="tablist" aria-label="Día">
                <button
                  type="button"
                  className={`${styles.dayTab} ${
                    day === null ? styles.dayTabActive : ''
                  }`}
                  onClick={() => setDay(null)}
                >
                  General
                </button>
                {days.map((value, index) => (
                  <button
                    key={value}
                    type="button"
                    className={`${styles.dayTab} ${
                      day === value ? styles.dayTabActive : ''
                    }`}
                    onClick={() => setDay(value)}
                  >
                    Día {index + 1} · {formatDateShort(value)}
                  </button>
                ))}
              </div>
            ) : null}

            <Card>
              <CardHeader
                title="Tabla de participantes"
                subtitle={
                  day
                    ? `Actividad del ${formatDateShort(day)}`
                    : 'Todos los inscritos, ordenados por puntos'
                }
              />
              <CardBody flush>
                {status === 'loading' ? (
                  <p className={styles.loading}>Cargando ranking…</p>
                ) : ranking.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="Aún no hay participantes"
                    description="Sé la primera persona en inscribirte al Reto Ciudadano."
                    action={
                      <ButtonLink to="/reto/registro">Inscribirme</ButtonLink>
                    }
                  />
                ) : (
                  <ol className={styles.list}>
                    {ranking.map((entry) => (
                      <li
                        key={entry.participantId}
                        className={`${styles.item} ${
                          entry.isCurrentUser ? styles.current : ''
                        }`}
                      >
                        <span
                          className={`${styles.position} ${
                            entry.position <= 3 && entry.points > 0
                              ? styles.medal
                              : ''
                          }`}
                        >
                          {entry.position <= 3 && entry.points > 0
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
                            {entry.deliveries > 0
                              ? `${formatLiters(entry.liters)} · ${formatNumber(
                                  entry.deliveries,
                                )} ${
                                  entry.deliveries === 1 ? 'entrega' : 'entregas'
                                }${
                                  raffleTickets(entry.points) > 0
                                    ? ` · ${raffleTickets(entry.points)} 🎟️`
                                    : ''
                                }`
                              : 'Inscrito · aún sin entregas'}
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
                )}
              </CardBody>
            </Card>
          </>
        )}
      </div>
    </RetoLayout>
  )
}
