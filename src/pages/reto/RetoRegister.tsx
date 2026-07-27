import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  CloudOff,
  Droplets,
  IdCard,
  Trophy,
} from 'lucide-react'
import { isSupabaseConfigured } from '@/lib/supabase'
import {
  RETO_MAX_LITERS,
  clearLocalParticipant,
  createRetoPledge,
  readLocalParticipant,
  registerRetoParticipant,
  saveLocalParticipant,
} from '@/lib/reto'
import type { LocalRetoIdentity } from '@/lib/reto'
import { RETO_RAFFLE } from '@/data/reto-prizes'
import { useRetoData } from '@/store/useRetoData'
import { useToast } from '@/store/useToast'
import { formatLiters } from '@/lib/format'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { RetoLayout } from './RetoLayout'
import styles from './RetoRegister.module.css'

/**
 * Inscripción exprés al Reto Ciudadano: nombre + cédula o teléfono.
 * Sin contraseña a propósito: en la feria cada segundo de fricción
 * cuesta participantes. El dispositivo recuerda la inscripción.
 */
export function RetoRegister() {
  const { notify } = useToast()

  // Si este teléfono ya se inscribió, mostramos directo el estado de éxito.
  const [identity, setIdentity] = useState<LocalRetoIdentity | null>(() =>
    readLocalParticipant(),
  )

  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Avisos de entrega del participante de este dispositivo.
  const { pledges, refresh } = useRetoData(30000)
  const [pledgeLiters, setPledgeLiters] = useState('')
  const [pledgeError, setPledgeError] = useState<string | undefined>()
  const [pledgeSaving, setPledgeSaving] = useState(false)

  const myPendingPledges = useMemo(
    () =>
      identity
        ? pledges.filter(
            (p) => p.participantId === identity.id && p.status === 'anunciada',
          )
        : [],
    [pledges, identity],
  )

  const handlePledge = async (event: FormEvent) => {
    event.preventDefault()
    if (!identity) return

    const amount = Number(pledgeLiters.replace(',', '.'))
    setPledgeSaving(true)
    const result = await createRetoPledge(identity.id, amount)
    setPledgeSaving(false)

    if (!result.ok) {
      setPledgeError(result.error)
      return
    }

    setPledgeLiters('')
    notify(
      `Aviso registrado: llevarás ${formatLiters(result.data.liters)} al stand.`,
      'success',
    )
    void refresh()
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    const result = await registerRetoParticipant(name, contact)
    setSubmitting(false)

    if (!result.ok) {
      setError(result.error)
      return
    }

    const next = { id: result.data.id, name: result.data.name }
    saveLocalParticipant(next)
    setIdentity(next)
  }

  const startOver = () => {
    clearLocalParticipant()
    setIdentity(null)
    setName('')
    setContact('')
    setError(null)
  }

  return (
    <RetoLayout
      actions={
        <ButtonLink to="/reto" variant="secondary" size="sm" icon={<Trophy size={16} />}>
          Ver ranking
        </ButtonLink>
      }
    >
      <div className={styles.wrap}>
        {!isSupabaseConfigured ? (
          <Card padded>
            <EmptyState
              icon={CloudOff}
              title="Las inscripciones aún no están abiertas"
              description="El Reto Ciudadano todavía no está conectado a la base de datos compartida. Acércate al stand de GreenOil."
            />
          </Card>
        ) : identity ? (
          <Card padded>
            <div className={styles.success}>
              <span className={styles.successIcon}>
                <CheckCircle2 size={32} aria-hidden />
              </span>
              <h1 className={styles.successTitle}>
                ¡Listo, {identity.name.split(' ')[0]}!
              </h1>
              <p className={styles.successText}>
                Ya estás en el Reto Ciudadano. Así se gana:
              </p>

              <div className={styles.steps}>
                <p className={styles.step}>
                  <span className={styles.stepNumber}>1</span>
                  Junta tu aceite usado en una botella plástica cerrada (¡frío,
                  nunca caliente!).
                </p>
                <p className={styles.step}>
                  <span className={styles.stepNumber}>2</span>
                  Llévala al stand de GreenOil y di tu nombre. El equipo pesa
                  tu entrega y la registra.
                </p>
                <p className={styles.step}>
                  <span className={styles.stepNumber}>3</span>
                  Ganas 10 puntos por litro y subes en el ranking en vivo.
                </p>
              </div>

              <p className={styles.prizeNote}>
                🏆 Los 3 primeros ganan premios, y cada{' '}
                {RETO_RAFFLE.pointsPerTicket} puntos te da un boleto para el
                sorteo entre todos. <Link to="/reto">Ver premios</Link>
              </p>

              <div className={styles.pledgeBox}>
                <p className={styles.pledgeTitle}>
                  <Droplets size={16} aria-hidden />
                  ¿Cuánto aceite llevarás?
                </p>
                <p className={styles.pledgeText}>
                  Anuncia tu entrega para que el stand te espere. Los puntos
                  se acreditan cuando pesamos tu botella.
                </p>

                {myPendingPledges.length > 0 ? (
                  <ul className={styles.pledgeList}>
                    {myPendingPledges.map((pledge) => (
                      <li key={pledge.id}>
                        Anunciaste <strong>{formatLiters(pledge.liters)}</strong>{' '}
                        · pendiente de entrega en el stand
                      </li>
                    ))}
                  </ul>
                ) : null}

                <form
                  className={styles.pledgeForm}
                  onSubmit={handlePledge}
                  noValidate
                >
                  <div className={styles.pledgeField}>
                    <Field
                      label="Litros que llevarás"
                      hideLabel
                      type="number"
                      inputMode="decimal"
                      min={0.5}
                      max={RETO_MAX_LITERS}
                      step={0.5}
                      placeholder="Ej: 2"
                      value={pledgeLiters}
                      error={pledgeError}
                      onChange={(e) => {
                        setPledgeLiters(e.target.value)
                        setPledgeError(undefined)
                      }}
                    />
                  </div>
                  <Button type="submit" loading={pledgeSaving}>
                    Anunciar
                  </Button>
                </form>
              </div>

              <div className={styles.successActions}>
                <ButtonLink to="/reto" size="lg" fullWidth>
                  Ver el ranking en vivo
                </ButtonLink>
                <button type="button" className={styles.switchLink} onClick={startOver}>
                  Inscribir a otra persona desde este teléfono
                </button>
              </div>
            </div>
          </Card>
        ) : (
          <Card>
            <CardHeader
              title="Únete al Reto Ciudadano"
              subtitle="Inscríbete en 20 segundos. Sin contraseñas ni correos."
            />
            <CardBody>
              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                {error ? (
                  <div className={styles.alert} role="alert">
                    <AlertCircle size={17} aria-hidden />
                    {error}
                  </div>
                ) : null}

                <Field
                  label="Nombre y apellido"
                  placeholder="Ana Pérez"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />

                <Field
                  label="Cédula o teléfono"
                  type="tel"
                  inputMode="numeric"
                  placeholder="0991234567"
                  leadingIcon={<IdCard size={17} />}
                  hint="Sólo para identificarte al entregar tu aceite y avisarte si ganas."
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                />

                <Button type="submit" size="lg" fullWidth loading={submitting}>
                  Inscribirme al Reto
                </Button>

                <p className={styles.finePrint}>
                  Al inscribirte, tu nombre aparecerá en el ranking público del
                  Reto Ciudadano.
                </p>
              </form>
            </CardBody>
          </Card>
        )}
      </div>
    </RetoLayout>
  )
}
