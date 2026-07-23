import type { City } from '@/types'

/**
 * Ciudades que operan su propio programa GreenOil.
 * Cada municipio ve únicamente los restaurantes, rutas y canjes de la
 * suya: el padrón, el ranking y las métricas están segmentados por ciudad.
 */
export const CITIES: City[] = [
  {
    id: 'city_gye',
    name: 'Guayaquil',
    province: 'Guayas',
    center: [-2.1894, -79.8891],
    zoom: 12,
  },
  {
    id: 'city_uio',
    name: 'Quito',
    province: 'Pichincha',
    center: [-0.1807, -78.4678],
    zoom: 12,
  },
  {
    id: 'city_cue',
    name: 'Cuenca',
    province: 'Azuay',
    center: [-2.9006, -79.0045],
    zoom: 13,
  },
]

/** Ciudad usada por defecto en la demo. */
export const DEFAULT_CITY_ID = 'city_gye'

export function findCity(id: string): City | undefined {
  return CITIES.find((c) => c.id === id)
}

export function cityName(id: string): string {
  return findCity(id)?.name ?? 'Ciudad'
}

/** Centro del mapa de una ciudad, con respaldo si el id no existe. */
export function cityCenter(id: string): [number, number] {
  return findCity(id)?.center ?? CITIES[0].center
}
