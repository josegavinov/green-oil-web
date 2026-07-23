import type { Route } from '@/types'

/** Centro del mapa: Guayaquil. */
export const CITY_CENTER: [number, number] = [-2.1894, -79.8891]

/** Rutas de recolección simuladas para el panel municipal y el mapa. */
export const ROUTES: Route[] = [
  {
    id: 'rt_norte',
    name: 'Ruta Norte',
    zone: 'Alborada · Sauces · Garzota',
    driver: 'Luis Maldonado',
    truck: 'GYE-0142',
    status: 'activa',
    stops: 12,
    litersCollected: 480,
    path: [
      [-2.1394, -79.9021],
      [-2.1462, -79.8975],
      [-2.1548, -79.8918],
      [-2.1631, -79.8872],
      [-2.1725, -79.8845],
    ],
  },
  {
    id: 'rt_centro',
    name: 'Ruta Centro',
    zone: 'Centro · Malecón · Las Peñas',
    driver: 'Andrea Cedeño',
    truck: 'GYE-0187',
    status: 'en_proceso',
    stops: 9,
    litersCollected: 355,
    path: [
      [-2.1894, -79.8891],
      [-2.1938, -79.8842],
      [-2.1975, -79.8798],
      [-2.2014, -79.8836],
      [-2.1962, -79.8905],
    ],
  },
  {
    id: 'rt_sur',
    name: 'Ruta Sur',
    zone: 'Guasmo · Trinitaria · Puerto',
    driver: 'Marco Villacís',
    truck: 'GYE-0223',
    status: 'programada',
    stops: 14,
    litersCollected: 0,
    path: [
      [-2.2412, -79.9105],
      [-2.2495, -79.9048],
      [-2.2571, -79.8994],
      [-2.2648, -79.8951],
    ],
  },
  {
    id: 'rt_via',
    name: 'Ruta Vía a la Costa',
    zone: 'Puerto Azul · Bosque · Km 12',
    driver: 'Karina Suárez',
    truck: 'GYE-0301',
    status: 'completada',
    stops: 7,
    litersCollected: 290,
    path: [
      [-2.1712, -79.9482],
      [-2.1758, -79.9601],
      [-2.1806, -79.9724],
    ],
  },
]

export const ROUTE_STATUS_LABEL: Record<Route['status'], string> = {
  activa: 'Activa',
  en_proceso: 'En proceso',
  programada: 'Programada',
  completada: 'Completada',
}
