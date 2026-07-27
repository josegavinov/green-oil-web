/* ============================================================
   Premios del Reto Ciudadano.
   Dos incentivos complementarios: el podio motiva a los punteros
   y el sorteo por boletos mantiene en juego a todos los demás
   (quien va #14 no alcanza el podio, pero sigue sumando boletos).
   Es un catálogo estático: se ajusta aquí antes de cada feria.
   ============================================================ */

export interface RetoPodiumPrize {
  /** Posición del ranking que lo gana (1, 2 o 3). */
  position: 1 | 2 | 3
  name: string
  description: string
}

export const RETO_PODIUM_PRIZES: RetoPodiumPrize[] = [
  {
    position: 1,
    name: 'Cena para dos',
    description: 'En un restaurante aliado del programa GreenOil.',
  },
  {
    position: 2,
    name: 'Kit ecológico',
    description: 'Embudo recolector, termo y productos del programa.',
  },
  {
    position: 3,
    name: 'Orden de consumo',
    description: 'Vale de $10 en comercios aliados del municipio.',
  },
]

export const RETO_RAFFLE = {
  /** Puntos necesarios por cada boleto del sorteo. */
  pointsPerTicket: 100,
  prize: 'una orden de consumo de $25 en restaurantes aliados',
} as const

/** Boletos de sorteo que corresponden a un puntaje. */
export function raffleTickets(points: number): number {
  return Math.floor(points / RETO_RAFFLE.pointsPerTicket)
}
