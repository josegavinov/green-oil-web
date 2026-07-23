import type { Route } from '@/types'

/** Rutas de recolección simuladas, segmentadas por ciudad. */
export const ROUTES: Route[] = [
  /* ---------------- Guayaquil ---------------- */
  {
    id: 'rt_gye_norte',
    cityId: 'city_gye',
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
    id: 'rt_gye_centro',
    cityId: 'city_gye',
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
    id: 'rt_gye_sur',
    cityId: 'city_gye',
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
    id: 'rt_gye_via',
    cityId: 'city_gye',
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

  /* ---------------- Quito ---------------- */
  {
    id: 'rt_uio_norte',
    cityId: 'city_uio',
    name: 'Ruta Norte',
    zone: 'Carcelén · Cotocollao · Ponceano',
    driver: 'Diego Andrade',
    truck: 'UIO-0455',
    status: 'activa',
    stops: 10,
    litersCollected: 315,
    path: [
      [-0.1042, -78.4802],
      [-0.1154, -78.4831],
      [-0.1271, -78.4869],
      [-0.1388, -78.4844],
    ],
  },
  {
    id: 'rt_uio_centro',
    cityId: 'city_uio',
    name: 'Ruta Centro',
    zone: 'La Mariscal · Centro Histórico',
    driver: 'Paola Jaramillo',
    truck: 'UIO-0478',
    status: 'programada',
    stops: 8,
    litersCollected: 0,
    path: [
      [-0.1807, -78.4678],
      [-0.1932, -78.4721],
      [-0.2201, -78.5124],
    ],
  },

  /* ---------------- Cuenca ---------------- */
  {
    id: 'rt_cue_centro',
    cityId: 'city_cue',
    name: 'Ruta Centro Histórico',
    zone: 'El Sagrario · San Blas · El Vado',
    driver: 'Fernanda Ochoa',
    truck: 'CUE-0112',
    status: 'en_proceso',
    stops: 6,
    litersCollected: 168,
    path: [
      [-2.8974, -79.0045],
      [-2.9012, -79.0089],
      [-2.9058, -79.0041],
      [-2.9021, -78.9982],
    ],
  },
]

export const ROUTE_STATUS_LABEL: Record<Route['status'], string> = {
  activa: 'Activa',
  en_proceso: 'En proceso',
  programada: 'Programada',
  completada: 'Completada',
}

/** Rutas de una ciudad concreta. */
export function routesOf(cityId: string): Route[] {
  return ROUTES.filter((r) => r.cityId === cityId)
}
