import type { Account, Pickup } from '@/types'
import { pointsForLiters } from '@/lib/impact'
import { toIsoDate } from '@/lib/format'

/**
 * Versión del sembrado. Al subirla, la app regenera las cuentas demo
 * la próxima vez que se carga (sin tocar las cuentas creadas a mano).
 */
export const SEED_VERSION = 3

/** Credenciales que se muestran en la pantalla de acceso rápido. */
export const DEMO_CREDENTIALS = {
  restaurant: { email: 'demo@greenoil.ec', password: 'greenoil' },
  city: { email: 'municipio@greenoil.ec', password: 'greenoil' },
} as const

/**
 * PRNG determinista (mulberry32). Con la misma semilla siempre produce
 * el mismo historial, así la demo se ve igual en cada equipo.
 */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Genera un historial de recolecciones repartido en los últimos meses.
 * Las entregas antiguas quedan como "recolectada" y la más reciente
 * puede quedar en curso, para que el dashboard tenga estados variados.
 */
function generatePickups(
  seed: number,
  count: number,
  minLiters: number,
  maxLiters: number,
): Pickup[] {
  const random = seededRandom(seed)
  const pickups: Pickup[] = []
  const today = new Date()

  for (let i = 0; i < count; i++) {
    // De más antigua a más reciente, ~cada 12-20 días.
    const daysAgo = Math.round((count - i) * (12 + random() * 8))
    const date = new Date(today)
    date.setDate(date.getDate() - daysAgo)

    const liters = Math.round(minLiters + random() * (maxLiters - minLiters))

    pickups.push({
      id: `pk_seed_${seed}_${i}`,
      date: toIsoDate(date),
      liters,
      points: pointsForLiters(liters),
      status: 'recolectada',
    })
  }

  return pickups
}

interface SeedRestaurant {
  name: string
  email: string
  phone: string
  address: string
  lat: number
  lng: number
  pickupCount: number
  litersRange: [number, number]
}

/** Restaurantes de Guayaquil que pueblan ranking, mapa y panel municipal. */
const RESTAURANTS: SeedRestaurant[] = [
  {
    name: 'Restaurante El Buen Sabor',
    email: 'demo@greenoil.ec',
    phone: '099 812 4471',
    address: 'Av. Francisco de Orellana 234, Kennedy Norte',
    lat: -2.1621,
    lng: -79.8971,
    pickupCount: 9,
    litersRange: [34, 72],
  },
  {
    name: 'La Parrilla del Ñato',
    email: 'parrilla@greenoil.ec',
    phone: '099 445 1120',
    address: 'Av. Estrada 1219, Urdesa Central',
    lat: -2.1748,
    lng: -79.9092,
    pickupCount: 11,
    litersRange: [40, 78],
  },
  {
    name: 'Green Burger Co.',
    email: 'greenburger@greenoil.ec',
    phone: '098 220 7734',
    address: 'C.C. Mall del Sol, local 118',
    lat: -2.1567,
    lng: -79.8896,
    pickupCount: 10,
    litersRange: [30, 64],
  },
  {
    name: 'Cevichería La Culata',
    email: 'laculata@greenoil.ec',
    phone: '097 903 5561',
    address: 'Malecón Simón Bolívar 512',
    lat: -2.1932,
    lng: -79.8804,
    pickupCount: 8,
    litersRange: [28, 58],
  },
  {
    name: 'Pizzería Il Forno',
    email: 'ilforno@greenoil.ec',
    phone: '096 118 4402',
    address: 'Av. Rodolfo Baquerizo, Alborada 6ta etapa',
    lat: -2.1398,
    lng: -79.9014,
    pickupCount: 7,
    litersRange: [22, 48],
  },
  {
    name: 'Encebollados Don Pepe',
    email: 'donpepe@greenoil.ec',
    phone: '099 671 2298',
    address: 'Av. 25 de Julio, Guasmo Sur',
    lat: -2.2489,
    lng: -79.9061,
    pickupCount: 9,
    litersRange: [18, 42],
  },
  {
    name: 'Sushi Nikkei',
    email: 'nikkei@greenoil.ec',
    phone: '098 550 3317',
    address: 'Plaza Lagos, Vía Samborondón km 6',
    lat: -2.1385,
    lng: -79.8482,
    pickupCount: 6,
    litersRange: [16, 34],
  },
  {
    name: 'Pollos El Ecuatoriano',
    email: 'elecuatoriano@greenoil.ec',
    phone: '097 224 8890',
    address: 'Av. Juan Tanca Marengo km 4',
    lat: -2.1489,
    lng: -79.9188,
    pickupCount: 12,
    litersRange: [45, 88],
  },
  {
    name: 'Café de la Ría',
    email: 'delaria@greenoil.ec',
    phone: '096 774 1023',
    address: 'Las Peñas, Numa Pompilio Llona 180',
    lat: -2.1846,
    lng: -79.8737,
    pickupCount: 5,
    litersRange: [10, 26],
  },
  {
    name: 'Marisquería Puerto Azul',
    email: 'puertoazul@greenoil.ec',
    phone: '099 338 9012',
    address: 'Vía a la Costa km 11, Puerto Azul',
    lat: -2.1794,
    lng: -79.9636,
    pickupCount: 7,
    litersRange: [24, 52],
  },
]

/** Construye el conjunto completo de cuentas de demostración. */
export function buildSeedAccounts(): Account[] {
  const createdAt = new Date()
  createdAt.setMonth(createdAt.getMonth() - 8)

  const restaurants: Account[] = RESTAURANTS.map((r, index) => {
    const pickups = generatePickups(
      index * 7919 + 13,
      r.pickupCount,
      r.litersRange[0],
      r.litersRange[1],
    )
    const liters = pickups.reduce((sum, p) => sum + p.liters, 0)
    const points = pickups.reduce((sum, p) => sum + p.points, 0)

    return {
      id: `acc_seed_${index}`,
      role: 'restaurant',
      name: r.name,
      email: r.email,
      password: DEMO_CREDENTIALS.restaurant.password,
      phone: r.phone,
      address: r.address,
      lat: r.lat,
      lng: r.lng,
      createdAt: createdAt.toISOString(),
      liters,
      points,
      pickups,
      redemptions: [],
      isDemo: true,
    }
  })

  const city: Account = {
    id: 'acc_seed_city',
    role: 'city',
    name: 'GAD Municipal de Guayaquil',
    email: DEMO_CREDENTIALS.city.email,
    password: DEMO_CREDENTIALS.city.password,
    phone: '04 259 4800',
    address: 'Palacio Municipal, Av. Malecón Simón Bolívar',
    lat: -2.1911,
    lng: -79.8836,
    createdAt: createdAt.toISOString(),
    liters: 0,
    points: 0,
    pickups: [],
    redemptions: [],
    isDemo: true,
  }

  return [...restaurants, city]
}
