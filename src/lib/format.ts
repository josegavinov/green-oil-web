/* ============================================================
   Formateo localizado (es-EC).
   ============================================================ */

const LOCALE = 'es-EC'

const numberFmt = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })
const decimalFmt = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const compactFmt = new Intl.NumberFormat(LOCALE, {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatNumber(value: number): string {
  return numberFmt.format(value)
}

export function formatDecimal(value: number): string {
  return decimalFmt.format(value)
}

export function formatCompact(value: number): string {
  return compactFmt.format(value)
}

export function formatLiters(value: number): string {
  return `${formatNumber(value)} L`
}

export function formatPoints(value: number): string {
  return `${formatNumber(value)} pts`
}

export function formatCo2(value: number): string {
  return `${formatDecimal(value)} kg`
}

/** "12 de marzo de 2026" a partir de un ISO date. */
export function formatDateLong(iso: string): string {
  const date = parseIsoDate(iso)
  if (!date) return iso
  return date.toLocaleDateString(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** "12/03/2026" a partir de un ISO date. */
export function formatDateShort(iso: string): string {
  const date = parseIsoDate(iso)
  if (!date) return iso
  return date.toLocaleDateString(LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

/** ISO date (YYYY-MM-DD) de hoy, en hora local. */
export function todayIso(): string {
  return toIsoDate(new Date())
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** ISO date desplazado N días respecto de hoy. */
export function isoDaysFromNow(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toIsoDate(date)
}

/**
 * Interpreta "YYYY-MM-DD" en hora local.
 * `new Date("2026-03-12")` se interpreta como UTC y en Ecuador (UTC-5)
 * retrocede un día, así que se construye la fecha por partes.
 */
function parseIsoDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  if (!match) {
    const fallback = new Date(iso)
    return Number.isNaN(fallback.getTime()) ? null : fallback
  }
  const [, year, month, day] = match
  return new Date(Number(year), Number(month) - 1, Number(day))
}

/** Etiqueta corta de mes ("mar") para los ejes de los gráficos. */
export function monthLabel(monthIndex: number): string {
  const date = new Date(2024, monthIndex, 1)
  const label = date.toLocaleDateString(LOCALE, { month: 'short' })
  return label.charAt(0).toUpperCase() + label.slice(1).replace('.', '')
}
