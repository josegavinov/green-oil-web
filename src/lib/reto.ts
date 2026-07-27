/* ============================================================
   Acceso a datos del Reto Ciudadano (Supabase).
   Las tablas y la función RPC viven en supabase/schema.sql.
   Las entregas sólo se insertan vía record_reto_delivery, que
   valida un PIN del lado del servidor: la clave anon es pública
   y sin ese control cualquiera podría acreditarse litros.
   ============================================================ */

import { supabase } from '@/lib/supabase'
import { toIsoDate } from '@/lib/format'
import { readStorage, writeStorage, removeStorage } from '@/lib/storage'
import type {
  RetoDelivery,
  RetoParticipant,
  RetoPledge,
  RetoRankingEntry,
} from '@/types'

/** Máximo de litros aceptados por entrega ciudadana (botellas, no tanques). */
export const RETO_MAX_LITERS = 50

const PARTICIPANT_KEY = 'greenoil.retoParticipant'

/* ----------------------------------------------------------
   Filas tal como llegan de Supabase (snake_case).
   ---------------------------------------------------------- */

interface ParticipantRow {
  id: string
  name: string
  contact: string
  created_at: string
}

interface DeliveryRow {
  id: string
  participant_id: string
  liters: number
  points: number
  created_at: string
}

const toParticipant = (row: ParticipantRow): RetoParticipant => ({
  id: row.id,
  name: row.name,
  contact: row.contact,
  createdAt: row.created_at,
})

const toDelivery = (row: DeliveryRow): RetoDelivery => ({
  id: row.id,
  participantId: row.participant_id,
  liters: Number(row.liters),
  points: row.points,
  createdAt: row.created_at,
})

interface PledgeRow {
  id: string
  participant_id: string
  liters: number
  status: 'anunciada' | 'entregada'
  delivery_id: string | null
  created_at: string
}

const toPledge = (row: PledgeRow): RetoPledge => ({
  id: row.id,
  participantId: row.participant_id,
  liters: Number(row.liters),
  status: row.status,
  deliveryId: row.delivery_id,
  createdAt: row.created_at,
})

/* ----------------------------------------------------------
   Lectura
   ---------------------------------------------------------- */

export interface RetoData {
  participants: RetoParticipant[]
  deliveries: RetoDelivery[]
  pledges: RetoPledge[]
}

export async function fetchRetoData(): Promise<RetoData> {
  if (!supabase) return { participants: [], deliveries: [], pledges: [] }

  const [participantsRes, deliveriesRes, pledgesRes] = await Promise.all([
    supabase
      .from('reto_participants')
      .select('id, name, contact, created_at')
      .order('created_at', { ascending: true }),
    supabase
      .from('reto_deliveries')
      .select('id, participant_id, liters, points, created_at')
      .order('created_at', { ascending: true }),
    supabase
      .from('reto_pledges')
      .select('id, participant_id, liters, status, delivery_id, created_at')
      .order('created_at', { ascending: true }),
  ])

  if (participantsRes.error) throw participantsRes.error
  if (deliveriesRes.error) throw deliveriesRes.error
  if (pledgesRes.error) throw pledgesRes.error

  return {
    participants: (participantsRes.data as ParticipantRow[]).map(toParticipant),
    deliveries: (deliveriesRes.data as DeliveryRow[]).map(toDelivery),
    pledges: (pledgesRes.data as PledgeRow[]).map(toPledge),
  }
}

/* ----------------------------------------------------------
   Escritura
   ---------------------------------------------------------- */

export type RetoResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string }

/** Deja sólo dígitos: acepta "099-123-4567" y "0991234567" como iguales. */
export function normalizeContact(raw: string): string {
  return raw.replace(/\D/g, '')
}

export async function registerRetoParticipant(
  name: string,
  rawContact: string,
): Promise<RetoResult<RetoParticipant>> {
  if (!supabase) {
    return { ok: false, error: 'El Reto Ciudadano no está configurado.' }
  }

  const contact = normalizeContact(rawContact)
  if (name.trim().length < 3) {
    return { ok: false, error: 'Ingresa un nombre de al menos 3 caracteres.' }
  }
  if (contact.length < 7) {
    return { ok: false, error: 'Ingresa una cédula o teléfono válido.' }
  }

  const { data, error } = await supabase
    .from('reto_participants')
    .insert({ name: name.trim(), contact })
    .select('id, name, contact, created_at')
    .single()

  if (error) {
    // 23505: violación de la restricción única sobre `contact`.
    if (error.code === '23505') {
      return {
        ok: false,
        error: 'Esa cédula o teléfono ya está inscrito en el Reto.',
      }
    }
    return { ok: false, error: 'No pudimos completar la inscripción. Intenta de nuevo.' }
  }

  return { ok: true, data: toParticipant(data as ParticipantRow) }
}

/**
 * El ciudadano anuncia cuántos litros llevará al stand. No acredita
 * puntos: sólo avisa. El stand la confirma con el peso real.
 */
export async function createRetoPledge(
  participantId: string,
  liters: number,
): Promise<RetoResult<RetoPledge>> {
  if (!supabase) {
    return { ok: false, error: 'El Reto Ciudadano no está configurado.' }
  }
  if (!Number.isFinite(liters) || liters <= 0) {
    return { ok: false, error: 'Ingresa una cantidad de litros mayor a 0.' }
  }
  if (liters > RETO_MAX_LITERS) {
    return {
      ok: false,
      error: `El máximo por entrega ciudadana es ${RETO_MAX_LITERS} litros.`,
    }
  }

  const { data, error } = await supabase
    .from('reto_pledges')
    .insert({ participant_id: participantId, liters })
    .select('id, participant_id, liters, status, delivery_id, created_at')
    .single()

  if (error) {
    return {
      ok: false,
      error: 'No pudimos registrar tu aviso. Intenta de nuevo.',
    }
  }

  return { ok: true, data: toPledge(data as PledgeRow) }
}

export async function recordRetoDelivery(
  participantId: string,
  liters: number,
  pin: string,
  /** Aviso que esta entrega confirma; queda marcado como entregado. */
  pledgeId?: string,
): Promise<RetoResult<RetoDelivery>> {
  if (!supabase) {
    return { ok: false, error: 'El Reto Ciudadano no está configurado.' }
  }
  if (!Number.isFinite(liters) || liters <= 0) {
    return { ok: false, error: 'Ingresa una cantidad de litros mayor a 0.' }
  }
  if (liters > RETO_MAX_LITERS) {
    return {
      ok: false,
      error: `El máximo por entrega ciudadana es ${RETO_MAX_LITERS} litros.`,
    }
  }
  if (!pin.trim()) {
    return { ok: false, error: 'Ingresa el PIN del programa.' }
  }

  const { data, error } = await supabase.rpc('record_reto_delivery', {
    p_participant: participantId,
    p_liters: liters,
    p_pin: pin.trim(),
    p_pledge: pledgeId ?? null,
  })

  if (error) {
    if (error.message.includes('PIN_INVALIDO')) {
      return { ok: false, error: 'PIN incorrecto. Verifica con el equipo del programa.' }
    }
    if (error.message.includes('LITROS_INVALIDOS')) {
      return { ok: false, error: 'La cantidad de litros no es válida.' }
    }
    return { ok: false, error: 'No pudimos registrar la entrega. Intenta de nuevo.' }
  }

  return { ok: true, data: toDelivery(data as DeliveryRow) }
}

/* ----------------------------------------------------------
   Identidad local: recordamos en este dispositivo quién se
   inscribió para resaltarlo en el ranking ("Tú").
   ---------------------------------------------------------- */

export interface LocalRetoIdentity {
  id: string
  name: string
}

export function readLocalParticipant(): LocalRetoIdentity | null {
  return readStorage<LocalRetoIdentity | null>(PARTICIPANT_KEY, null)
}

export function saveLocalParticipant(identity: LocalRetoIdentity): void {
  writeStorage(PARTICIPANT_KEY, identity)
}

export function clearLocalParticipant(): void {
  removeStorage(PARTICIPANT_KEY)
}

/* ----------------------------------------------------------
   Agregación del ranking
   ---------------------------------------------------------- */

/** Día local (YYYY-MM-DD) en que ocurrió una entrega. */
export function deliveryDay(delivery: RetoDelivery): string {
  return toIsoDate(new Date(delivery.createdAt))
}

/** Días distintos con actividad, en orden cronológico (días de feria). */
export function retoDays(deliveries: RetoDelivery[]): string[] {
  return [...new Set(deliveries.map(deliveryDay))].sort()
}

/**
 * Ranking del Reto. Incluye a TODOS los inscritos, también a quienes
 * aún no entregan aceite: participar empieza por inscribirse.
 * Con `day` se limita a las entregas de ese día (vista por día de feria).
 */
export function buildRetoRanking(
  participants: RetoParticipant[],
  deliveries: RetoDelivery[],
  options: { day?: string; currentId?: string | null } = {},
): RetoRankingEntry[] {
  const relevant = options.day
    ? deliveries.filter((d) => deliveryDay(d) === options.day)
    : deliveries

  const totals = new Map<string, { liters: number; points: number; count: number }>()
  for (const delivery of relevant) {
    const entry = totals.get(delivery.participantId) ?? {
      liters: 0,
      points: 0,
      count: 0,
    }
    entry.liters += delivery.liters
    entry.points += delivery.points
    entry.count += 1
    totals.set(delivery.participantId, entry)
  }

  return participants
    .map((participant) => {
      const total = totals.get(participant.id)
      return {
        participantId: participant.id,
        name: participant.name,
        liters: total?.liters ?? 0,
        points: total?.points ?? 0,
        deliveries: total?.count ?? 0,
        createdAt: participant.createdAt,
      }
    })
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.liters - a.liters ||
        a.createdAt.localeCompare(b.createdAt),
    )
    .map(({ createdAt: _createdAt, ...entry }, index) => ({
      ...entry,
      position: index + 1,
      isCurrentUser: entry.participantId === options.currentId,
    }))
}
