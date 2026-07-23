import type { Account, Certificate, Pickup, Redemption } from '@/types'
import { pointsForLiters, pendingCertificates } from '@/lib/impact'
import { toIsoDate } from '@/lib/format'
import { CITIES } from './cities'
import { findReward } from './rewards'

/**
 * Versión del sembrado. Al subirla, la app regenera las cuentas demo
 * la próxima vez que se carga (sin tocar las cuentas creadas a mano).
 */
export const SEED_VERSION = 6

/** Contraseña compartida por todas las cuentas sembradas. */
export const DEMO_PASSWORD = 'greenoil'

/** Credenciales que se muestran en la pantalla de acceso rápido. */
export const DEMO_CREDENTIALS = {
  restaurant: { email: 'demo@greenoil.ec', password: DEMO_PASSWORD },
  city: { email: 'municipio@greenoil.ec', password: DEMO_PASSWORD },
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
 * Genera un historial repartido en los últimos meses.
 * Todas las entregas sembradas quedan como "recolectada": son historia
 * ya confirmada por el municipio, con litros pesados y puntos acreditados.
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
    const iso = toIsoDate(date)

    const requested = Math.round(minLiters + random() * (maxLiters - minLiters))
    // Lo pesado casi nunca coincide con lo declarado: ±8 %.
    const collected = Math.max(
      1,
      Math.round(requested * (0.92 + random() * 0.16)),
    )

    pickups.push({
      id: `pk_seed_${seed}_${i}`,
      date: iso,
      requestedLiters: requested,
      collectedLiters: collected,
      points: pointsForLiters(collected),
      status: 'recolectada',
      collectedAt: iso,
    })
  }

  return pickups
}

/**
 * Solicitudes todavía abiertas, para que el municipio tenga trabajo
 * pendiente desde el primer minuto de la demo.
 * El número es hace cuántos días se solicitó.
 */
function generateOpenPickups(
  seed: number,
  open: { status: Exclude<Pickup['status'], 'recolectada'>; daysAgo: number }[],
  minLiters: number,
  maxLiters: number,
): Pickup[] {
  const random = seededRandom(seed + 991)
  const today = new Date()

  return open.map((entry, i) => {
    const date = new Date(today)
    date.setDate(date.getDate() - entry.daysAgo)

    return {
      id: `pk_open_${seed}_${i}`,
      date: toIsoDate(date),
      requestedLiters: Math.round(
        minLiters + random() * (maxLiters - minLiters),
      ),
      collectedLiters: null,
      points: 0,
      status: entry.status,
      collectedAt: null,
    }
  })
}

interface SeedRestaurant {
  cityId: string
  name: string
  email: string
  phone: string
  address: string
  lat: number
  lng: number
  pickupCount: number
  litersRange: [number, number]
  /** Solicitudes sin confirmar con las que arranca la demo. */
  open?: { status: Exclude<Pickup['status'], 'recolectada'>; daysAgo: number }[]
  /** Canjes ya solicitados. El último puede estar pendiente de entrega. */
  redeems?: { rewardId: string; daysAgo: number; delivered: boolean }[]
}

/** Restaurantes que pueblan ranking, mapa y panel municipal. */
const RESTAURANTS: SeedRestaurant[] = [
  /* ---------------- Guayaquil ---------------- */
  {
    cityId: 'city_gye',
    name: 'Restaurante El Buen Sabor',
    email: 'demo@greenoil.ec',
    phone: '099 812 4471',
    address: 'Av. Francisco de Orellana 234, Kennedy Norte',
    lat: -2.1621,
    lng: -79.8971,
    pickupCount: 9,
    litersRange: [34, 72],
    open: [
      { status: 'en_ruta', daysAgo: 1 },
      { status: 'pendiente', daysAgo: 0 },
    ],
    redeems: [
      { rewardId: 'rw_voucher10', daysAgo: 40, delivered: true },
      { rewardId: 'rw_publicidad', daysAgo: 3, delivered: false },
    ],
  },
  {
    cityId: 'city_gye',
    name: 'La Parrilla del Ñato',
    email: 'parrilla@greenoil.ec',
    phone: '099 445 1120',
    address: 'Av. Estrada 1219, Urdesa Central',
    lat: -2.1748,
    lng: -79.9092,
    pickupCount: 11,
    litersRange: [40, 78],
    open: [{ status: 'programada', daysAgo: 2 }],
    redeems: [{ rewardId: 'rw_voucher25', daysAgo: 6, delivered: false }],
  },
  {
    cityId: 'city_gye',
    name: 'Green Burger Co.',
    email: 'greenburger@greenoil.ec',
    phone: '098 220 7734',
    address: 'C.C. Mall del Sol, local 118',
    lat: -2.1567,
    lng: -79.8896,
    pickupCount: 10,
    litersRange: [30, 64],
    open: [{ status: 'pendiente', daysAgo: 1 }],
  },
  {
    cityId: 'city_gye',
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
    cityId: 'city_gye',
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
    cityId: 'city_gye',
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
    cityId: 'city_gye',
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
    cityId: 'city_gye',
    name: 'Pollos El Ecuatoriano',
    email: 'elecuatoriano@greenoil.ec',
    phone: '097 224 8890',
    address: 'Av. Juan Tanca Marengo km 4',
    lat: -2.1489,
    lng: -79.9188,
    pickupCount: 12,
    litersRange: [45, 88],
    open: [{ status: 'en_ruta', daysAgo: 1 }],
    redeems: [{ rewardId: 'rw_mantenimiento', daysAgo: 12, delivered: true }],
  },
  {
    cityId: 'city_gye',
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
    cityId: 'city_gye',
    name: 'Marisquería Puerto Azul',
    email: 'puertoazul@greenoil.ec',
    phone: '099 338 9012',
    address: 'Vía a la Costa km 11, Puerto Azul',
    lat: -2.1794,
    lng: -79.9636,
    pickupCount: 7,
    litersRange: [24, 52],
  },

  /* ---------------- Quito ---------------- */
  {
    cityId: 'city_uio',
    name: 'Fritada de la Mariscal',
    email: 'lamariscal@greenoil.ec',
    phone: '099 204 5512',
    address: 'Av. Amazonas y Veintimilla, La Mariscal',
    lat: -0.1932,
    lng: -78.4721,
    pickupCount: 8,
    litersRange: [26, 55],
  },
  {
    cityId: 'city_uio',
    name: 'Hornado Doña Lucrecia',
    email: 'lucrecia@greenoil.ec',
    phone: '098 771 3390',
    address: 'Mercado de Cotocollao, Ponceano',
    lat: -0.1154,
    lng: -78.4831,
    pickupCount: 10,
    litersRange: [32, 68],
    open: [{ status: 'en_ruta', daysAgo: 1 }],
    redeems: [{ rewardId: 'rw_voucher10', daysAgo: 4, delivered: false }],
  },
  {
    cityId: 'city_uio',
    name: 'Café Quiteño Centro',
    email: 'quitenocentro@greenoil.ec',
    phone: '096 550 8821',
    address: 'García Moreno 1170, Centro Histórico',
    lat: -0.2201,
    lng: -78.5124,
    pickupCount: 6,
    litersRange: [12, 30],
  },
  {
    cityId: 'city_uio',
    name: 'Pollos Cumbayá',
    email: 'cumbaya@greenoil.ec',
    phone: '099 118 4407',
    address: 'Vía Interoceánica km 12, Cumbayá',
    lat: -0.2044,
    lng: -78.4287,
    pickupCount: 9,
    litersRange: [30, 62],
  },

  /* ---------------- Cuenca ---------------- */
  {
    cityId: 'city_cue',
    name: 'Mote Pillo El Vado',
    email: 'elvado@greenoil.ec',
    phone: '098 330 2214',
    address: 'La Condamine y Tarqui, El Vado',
    lat: -2.9012,
    lng: -79.0089,
    pickupCount: 7,
    litersRange: [20, 44],
  },
  {
    cityId: 'city_cue',
    name: 'Cuy Asado San Blas',
    email: 'sanblas@greenoil.ec',
    phone: '097 882 6640',
    address: 'Plaza de San Blas, Centro Histórico',
    lat: -2.8974,
    lng: -78.9982,
    pickupCount: 5,
    litersRange: [14, 32],
  },
  {
    cityId: 'city_cue',
    name: 'Trattoria Tomebamba',
    email: 'tomebamba@greenoil.ec',
    phone: '099 447 1185',
    address: 'Av. 3 de Noviembre, orillas del Tomebamba',
    lat: -2.9058,
    lng: -79.0041,
    pickupCount: 8,
    litersRange: [22, 50],
    open: [{ status: 'pendiente', daysAgo: 2 }],
  },
]

/** Un municipio por ciudad. El de Guayaquil es la cuenta de demostración. */
const MUNICIPALITIES: {
  cityId: string
  name: string
  email: string
  phone: string
  address: string
}[] = [
  {
    cityId: 'city_gye',
    name: 'GAD Municipal de Guayaquil',
    email: DEMO_CREDENTIALS.city.email,
    phone: '04 259 4800',
    address: 'Palacio Municipal, Av. Malecón Simón Bolívar',
  },
  {
    cityId: 'city_uio',
    name: 'Municipio del Distrito Metropolitano de Quito',
    email: 'quito@greenoil.ec',
    phone: '02 395 2300',
    address: 'Venezuela y Chile, Centro Histórico',
  },
  {
    cityId: 'city_cue',
    name: 'GAD Municipal de Cuenca',
    email: 'cuenca@greenoil.ec',
    phone: '07 284 5499',
    address: 'Bolívar 7-67 y Borrero',
  },
]

/** Construye el conjunto completo de cuentas de demostración. */
export function buildSeedAccounts(): Account[] {
  const createdAt = new Date()
  createdAt.setMonth(createdAt.getMonth() - 8)
  const createdIso = toIsoDate(createdAt)

  const restaurants: Account[] = RESTAURANTS.map((r, index) => {
    const seed = index * 7919 + 13

    const collected = generatePickups(
      seed,
      r.pickupCount,
      r.litersRange[0],
      r.litersRange[1],
    )
    const open = generateOpenPickups(
      seed,
      r.open ?? [],
      r.litersRange[0],
      r.litersRange[1],
    )

    // Sólo lo confirmado cuenta como litros y puntos ganados.
    const liters = collected.reduce((sum, p) => sum + (p.collectedLiters ?? 0), 0)
    const lifetimePoints = collected.reduce((sum, p) => sum + p.points, 0)

    // Los certificados se fechan con la entrega que hizo subir de nivel.
    const certificates: Certificate[] = pendingCertificates(
      lifetimePoints,
      [],
      collected.at(-1)?.date ?? createdIso,
    )

    const redemptions: Redemption[] = (r.redeems ?? []).flatMap((entry, i) => {
      const reward = findReward(entry.rewardId)
      if (!reward) return []

      const date = new Date()
      date.setDate(date.getDate() - entry.daysAgo)
      const iso = toIsoDate(date)

      return [
        {
          id: `rd_seed_${seed}_${i}`,
          date: iso,
          rewardId: reward.id,
          rewardName: reward.name,
          points: reward.cost,
          status: entry.delivered
            ? ('entregado' as const)
            : ('solicitado' as const),
          deliveredAt: entry.delivered ? iso : null,
        },
      ]
    })

    // Canjear descuenta del saldo, no del histórico: el nivel no baja.
    const spent = redemptions.reduce((sum, r2) => sum + r2.points, 0)

    return {
      id: `acc_seed_${index}`,
      role: 'restaurant',
      cityId: r.cityId,
      name: r.name,
      email: r.email,
      password: DEMO_PASSWORD,
      phone: r.phone,
      address: r.address,
      lat: r.lat,
      lng: r.lng,
      createdAt: createdAt.toISOString(),
      liters,
      points: Math.max(lifetimePoints - spent, 0),
      lifetimePoints,
      pickups: [...collected, ...open],
      redemptions,
      certificates,
      isDemo: true,
    }
  })

  const municipalities: Account[] = MUNICIPALITIES.map((m, index) => {
    const city = CITIES.find((c) => c.id === m.cityId) ?? CITIES[0]
    return {
      id: `acc_seed_city_${index}`,
      role: 'city',
      cityId: m.cityId,
      name: m.name,
      email: m.email,
      password: DEMO_PASSWORD,
      phone: m.phone,
      address: m.address,
      lat: city.center[0],
      lng: city.center[1],
      createdAt: createdAt.toISOString(),
      liters: 0,
      points: 0,
      lifetimePoints: 0,
      pickups: [],
      redemptions: [],
      certificates: [],
      isDemo: true,
    }
  })

  return [...restaurants, ...municipalities]
}
