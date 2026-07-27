import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  BellRing,
  CloudOff,
  Droplets,
  QrCode as QrCodeIcon,
  Scale,
  Search,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react'
import { useToast } from '@/store/useToast'
import { useRetoData } from '@/store/useRetoData'
import { isSupabaseConfigured } from '@/lib/supabase'
import {
  RETO_MAX_LITERS,
  buildRetoRanking,
  deliveryDay,
  recordRetoDelivery,
  registerRetoParticipant,
} from '@/lib/reto'
import { pointsForLiters } from '@/lib/impact'
import {
  formatDateShort,
  formatLiters,
  formatNumber,
  formatPoints,
  toIsoDate,
  todayIso,
} from '@/lib/format'
import type { RetoRankingEntry } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { StatCard } from '@/components/ui/StatCard'
import { DataTable } from '@/components/ui/DataTable'
import type { Column } from '@/components/ui/DataTable'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { QrCode } from '@/components/ui/QrCode'
import utils from '@/styles/utils.module.css'
import styles from './CityReto.module.css'

/**
 * Administración del Reto Ciudadano desde el panel municipal.
 * Aquí el equipo del stand inscribe participantes sin teléfono y
 * registra las entregas pesadas (protegidas por el PIN del programa).
 */
export function CityReto() {
  const { notify } = useToast()
  const { participants, deliveries, pledges, status, refresh } =
    useRetoData(20000)

  const [query, setQuery] = useState('')

  // Modal "registrar entrega".
  const [target, setTarget] = useState<RetoRankingEntry | null>(null)
  const [liters, setLiters] = useState('')
  const [pin, setPin] = useState('')
  // Aviso que se está confirmando, si la entrega viene de uno.
  const [pledgeId, setPledgeId] = useState<string | null>(null)
  const [deliveryError, setDeliveryError] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)

  // Modal con el QR de inscripción para imprimir o proyectar.
  const [qrOpen, setQrOpen] = useState(false)

  // Modal "inscribir participante".
  const [enrollOpen, setEnrollOpen] = useState(false)
  const [enrollName, setEnrollName] = useState('')
  const [enrollContact, setEnrollContact] = useState('')
  const [enrollError, setEnrollError] = useState<string | undefined>()
  const [enrolling, setEnrolling] = useState(false)

  const ranking = useMemo(
    () => buildRetoRanking(participants, deliveries),
    [participants, deliveries],
  )

  const lastDelivery = useMemo(() => {
    const map = new Map<string, string>()
    for (const delivery of deliveries) {
      const prev = map.get(delivery.participantId)
      if (!prev || delivery.createdAt > prev) {
        map.set(delivery.participantId, delivery.createdAt)
      }
    }
    return map
  }, [deliveries])

  const contactOf = useMemo(
    () => new Map(participants.map((p) => [p.id, p.contact])),
    [participants],
  )

  // Avisos pendientes, con los datos del participante ya resueltos.
  const pendingPledges = useMemo(() => {
    const byId = new Map(ranking.map((entry) => [entry.participantId, entry]))
    return pledges
      .filter((pledge) => pledge.status === 'anunciada')
      .map((pledge) => ({ pledge, entry: byId.get(pledge.participantId) }))
      .filter(
        (item): item is { pledge: (typeof pledges)[number]; entry: RetoRankingEntry } =>
          item.entry !== undefined,
      )
  }, [pledges, ranking])

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return ranking
    return ranking.filter(
      (entry) =>
        entry.name.toLowerCase().includes(needle) ||
        (contactOf.get(entry.participantId) ?? '').includes(needle),
    )
  }, [ranking, query, contactOf])

  const totalLiters = deliveries.reduce((sum, d) => sum + d.liters, 0)
  const today = todayIso()
  const litersToday = deliveries
    .filter((d) => deliveryDay(d) === today)
    .reduce((sum, d) => sum + d.liters, 0)

  const closeDeliveryModal = () => {
    setTarget(null)
    setLiters('')
    setPledgeId(null)
    setDeliveryError(undefined)
  }

  /** Abre el modal de entrega; si viene de un aviso, precarga litros. */
  const openDelivery = (entry: RetoRankingEntry, pledge?: { id: string; liters: number }) => {
    setTarget(entry)
    setPledgeId(pledge?.id ?? null)
    setLiters(pledge ? String(pledge.liters) : '')
    setDeliveryError(undefined)
  }

  const handleDelivery = async (event: FormEvent) => {
    event.preventDefault()
    if (!target) return

    const amount = Number(liters.replace(',', '.'))
    setSaving(true)
    const result = await recordRetoDelivery(
      target.participantId,
      amount,
      pin,
      pledgeId ?? undefined,
    )
    setSaving(false)

    if (!result.ok) {
      setDeliveryError(result.error)
      return
    }

    notify(
      `Entrega registrada: ${formatLiters(result.data.liters)} de ${
        target.name
      } (+${formatNumber(result.data.points)} pts).`,
      'success',
    )
    closeDeliveryModal()
    void refresh()
  }

  const closeEnrollModal = () => {
    setEnrollOpen(false)
    setEnrollName('')
    setEnrollContact('')
    setEnrollError(undefined)
  }

  const handleEnroll = async (event: FormEvent) => {
    event.preventDefault()
    setEnrolling(true)
    const result = await registerRetoParticipant(enrollName, enrollContact)
    setEnrolling(false)

    if (!result.ok) {
      setEnrollError(result.error)
      return
    }

    notify(`${result.data.name} quedó inscrito en el Reto.`, 'success')
    closeEnrollModal()
    void refresh()
  }

  const columns: Column<RetoRankingEntry>[] = [
    {
      key: 'participant',
      header: 'Participante',
      render: (row) => (
        <div>
          <p className={styles.name}>
            {row.position <= 3 && row.points > 0
              ? `${['🥇', '🥈', '🥉'][row.position - 1]} `
              : `#${row.position} `}
            {row.name}
          </p>
          <p className={styles.muted}>{contactOf.get(row.participantId)}</p>
        </div>
      ),
    },
    {
      key: 'deliveries',
      header: 'Entregas',
      numeric: true,
      render: (row) => formatNumber(row.deliveries),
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
      render: (row) => formatPoints(row.points),
    },
    {
      key: 'last',
      header: 'Última entrega',
      render: (row) => {
        const last = lastDelivery.get(row.participantId)
        return last ? (
          formatDateShort(toIsoDate(new Date(last)))
        ) : (
          <span className={styles.muted}>—</span>
        )
      },
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <Button
          size="sm"
          variant="soft"
          icon={<Scale size={15} />}
          onClick={() => openDelivery(row)}
        >
          Registrar entrega
        </Button>
      ),
    },
  ]

  if (!isSupabaseConfigured) {
    return (
      <div className={utils.stack}>
        <PageHeader
          title="Reto Ciudadano"
          description="Programa piloto de recolección ciudadana de aceite usado."
        />
        <Card padded>
          <EmptyState
            icon={CloudOff}
            title="El Reto Ciudadano no está conectado"
            description="Configura las variables VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY siguiendo docs/reto-ciudadano.md."
          />
        </Card>
      </div>
    )
  }

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Reto Ciudadano"
        description="Inscribe participantes y registra las entregas pesadas en el stand. Los puntos se acreditan al registrar cada entrega."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<QrCodeIcon size={16} />}
              onClick={() => setQrOpen(true)}
            >
              QR de inscripción
            </Button>
            <Button
              icon={<UserPlus size={16} />}
              onClick={() => setEnrollOpen(true)}
            >
              Inscribir participante
            </Button>
          </>
        }
      />

      <div className={utils.gridStats}>
        <StatCard
          label="Participantes"
          value={formatNumber(participants.length)}
          hint="inscritos en el Reto"
          icon={Users}
          tone="green"
        />
        <StatCard
          label="Aceite recolectado"
          value={formatLiters(totalLiters)}
          hint="acumulado del Reto"
          icon={Droplets}
          tone="blue"
        />
        <StatCard
          label="Recolectado hoy"
          value={formatLiters(litersToday)}
          hint="entregas del día en curso"
          icon={Scale}
          tone="amber"
        />
        <StatCard
          label="Puntos entregados"
          value={formatNumber(deliveries.reduce((s, d) => s + d.points, 0))}
          hint="10 puntos por litro"
          icon={Sparkles}
          tone="violet"
        />
      </div>

      {pendingPledges.length > 0 ? (
        <Card>
          <CardHeader
            title="Entregas anunciadas"
            subtitle="Ciudadanos que avisaron cuánto aceite traerán al stand"
          />
          <CardBody flush>
            <ul className={styles.pledgeRows}>
              {pendingPledges.map(({ pledge, entry }) => (
                <li key={pledge.id} className={styles.pledgeRow}>
                  <span className={styles.pledgeIcon}>
                    <BellRing size={16} aria-hidden />
                  </span>
                  <div className={styles.pledgeInfo}>
                    <p className={styles.name}>{entry.name}</p>
                    <p className={styles.muted}>
                      Anunció {formatLiters(pledge.liters)} ·{' '}
                      {formatDateShort(toIsoDate(new Date(pledge.createdAt)))}{' '}
                      {new Date(pledge.createdAt).toLocaleTimeString('es-EC', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    icon={<Scale size={15} />}
                    onClick={() =>
                      openDelivery(entry, {
                        id: pledge.id,
                        liters: pledge.liters,
                      })
                    }
                  >
                    Confirmar entrega
                  </Button>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      ) : null}

      <Card>
        <CardHeader
          title="Participantes"
          subtitle="Ordenados por puntos acumulados"
        />
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Field
              label="Buscar participante"
              hideLabel
              placeholder="Buscar por nombre, cédula o teléfono"
              leadingIcon={<Search size={16} />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <CardBody flush>
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(row) => row.participantId}
            empty={
              <EmptyState
                icon={Users}
                title={
                  status === 'loading'
                    ? 'Cargando participantes…'
                    : query
                      ? 'Sin resultados para esa búsqueda'
                      : 'Aún no hay inscritos'
                }
                description={
                  query
                    ? undefined
                    : 'Inscribe al primer participante o comparte el enlace /reto/registro en el stand.'
                }
              />
            }
          />
        </CardBody>
      </Card>

      {/* ---------- Modal: registrar entrega ---------- */}
      <Modal
        open={target !== null}
        onClose={closeDeliveryModal}
        title="Registrar entrega"
        subtitle={target ? `${target.name} · ${formatPoints(target.points)} acumulados` : undefined}
        footer={
          <>
            <Button variant="ghost" onClick={closeDeliveryModal}>
              Cancelar
            </Button>
            <Button type="submit" form="reto-delivery-form" loading={saving}>
              Confirmar entrega
            </Button>
          </>
        }
      >
        <form
          id="reto-delivery-form"
          className={styles.modalForm}
          onSubmit={handleDelivery}
          noValidate
        >
          {pledgeId ? (
            <p className={styles.modalHint}>
              Estás confirmando un aviso: los litros vienen precargados con lo
              anunciado. Ajusta la cifra al peso real de la balanza.
            </p>
          ) : null}
          <Field
            label="Litros pesados"
            type="number"
            inputMode="decimal"
            min={0.5}
            max={RETO_MAX_LITERS}
            step={0.5}
            placeholder="2.5"
            hint={`Máximo ${RETO_MAX_LITERS} litros por entrega ciudadana.`}
            value={liters}
            error={deliveryError}
            onChange={(e) => {
              setLiters(e.target.value)
              setDeliveryError(undefined)
            }}
          />
          <Field
            label="PIN del programa"
            type="password"
            autoComplete="off"
            placeholder="••••"
            hint="Lo define el municipio en la base de datos. Evita registros no autorizados."
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
          {liters && Number(liters.replace(',', '.')) > 0 ? (
            <p className={styles.modalHint}>
              Se acreditarán{' '}
              <strong>
                {formatNumber(pointsForLiters(Number(liters.replace(',', '.'))))}{' '}
                puntos
              </strong>{' '}
              a {target?.name}.
            </p>
          ) : null}
        </form>
      </Modal>

      {/* ---------- Modal: QR de inscripción ---------- */}
      <Modal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title="QR de inscripción"
        subtitle="Imprímelo en grande para el stand o proyéctalo en la pantalla"
      >
        <div className={styles.qrModal}>
          <QrCode
            value={`${window.location.origin}/reto/registro`}
            size={260}
          />
          <p className={styles.qrUrl}>
            {window.location.origin}/reto/registro
          </p>
          <p className={styles.muted}>
            Quien lo escanee cae directo en la inscripción exprés del Reto
            (20 segundos, sin contraseña). La página pública del ranking
            también muestra este QR en pantallas grandes.
          </p>
        </div>
      </Modal>

      {/* ---------- Modal: inscribir participante ---------- */}
      <Modal
        open={enrollOpen}
        onClose={closeEnrollModal}
        title="Inscribir participante"
        subtitle="Para vecinos sin teléfono a mano: quedan inscritos igual que desde el QR."
        footer={
          <>
            <Button variant="ghost" onClick={closeEnrollModal}>
              Cancelar
            </Button>
            <Button type="submit" form="reto-enroll-form" loading={enrolling}>
              Inscribir
            </Button>
          </>
        }
      >
        <form
          id="reto-enroll-form"
          className={styles.modalForm}
          onSubmit={handleEnroll}
          noValidate
        >
          <Field
            label="Nombre y apellido"
            placeholder="Ana Pérez"
            value={enrollName}
            error={enrollError}
            onChange={(e) => {
              setEnrollName(e.target.value)
              setEnrollError(undefined)
            }}
          />
          <Field
            label="Cédula o teléfono"
            type="tel"
            inputMode="numeric"
            placeholder="0991234567"
            value={enrollContact}
            onChange={(e) => setEnrollContact(e.target.value)}
          />
        </form>
      </Modal>
    </div>
  )
}
