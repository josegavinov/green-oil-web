import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import type { Account, Route } from '@/types'
import { ROUTE_STATUS_LABEL } from '@/data/routes'
import { CITIES } from '@/data/cities'
import { formatLiters } from '@/lib/format'
import styles from './CollectionMap.module.css'

/**
 * Leaflet resuelve sus iconos PNG por URL relativa y con un bundler
 * quedan rotos. Se usan marcadores SVG inline para evitarlo.
 */
function pinIcon(color: string, glyph: string): L.DivIcon {
  return L.divIcon({
    className: '',
    iconSize: [30, 40],
    iconAnchor: [15, 38],
    popupAnchor: [0, -34],
    html: `
      <svg width="30" height="40" viewBox="0 0 30 40" xmlns="http://www.w3.org/2000/svg">
        <path d="M15 39C15 39 28 24.5 28 15A13 13 0 1 0 2 15c0 9.5 13 24 13 24Z"
              fill="${color}" stroke="white" stroke-width="2.5"/>
        <text x="15" y="20" text-anchor="middle" font-size="13"
              font-family="system-ui, sans-serif">${glyph}</text>
      </svg>`,
  })
}

const RESTAURANT_ICON = pinIcon('#039855', '🍽')
const TRUCK_ICON = pinIcon('#2e90fa', '🚚')

const ROUTE_COLORS: Record<Route['status'], string> = {
  activa: 'var(--brand-500)',
  en_proceso: '#2e90fa',
  programada: '#f79009',
  completada: '#98a2b3',
}

/** Avanza el camión por la polilínea, un punto cada `intervalMs`. */
function useTruckPosition(path: [number, number][], intervalMs = 3000) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (path.length < 2) return
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % path.length),
      intervalMs,
    )
    return () => window.clearInterval(timer)
  }, [path, intervalMs])

  return path[Math.min(index, path.length - 1)] ?? CITIES[0].center
}

interface CollectionMapProps {
  restaurants: Account[]
  routes?: Route[]
  /** Centra el mapa en esta posición en lugar del centro de la ciudad. */
  center?: [number, number]
  zoom?: number
  height?: number
  /** Muestra el camión moviéndose por la primera ruta activa. */
  showTruck?: boolean
}

export function CollectionMap({
  restaurants,
  routes = [],
  center = CITIES[0].center,
  zoom = 12,
  height = 460,
  showTruck = true,
}: CollectionMapProps) {
  const truckRoute = useMemo(
    () => routes.find((r) => r.status === 'activa') ?? routes[0],
    [routes],
  )
  const truckPosition = useTruckPosition(truckRoute?.path ?? [])

  return (
    <div>
      <div className={styles.map} style={{ height }}>
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />

          {routes.map((route) => (
            <Polyline
              key={route.id}
              positions={route.path}
              pathOptions={{
                color: ROUTE_COLORS[route.status],
                weight: 4,
                opacity: 0.85,
                dashArray: route.status === 'programada' ? '8 8' : undefined,
              }}
            />
          ))}

          {restaurants.map((restaurant) => (
            <Marker
              key={restaurant.id}
              position={[restaurant.lat, restaurant.lng]}
              icon={RESTAURANT_ICON}
            >
              <Popup>
                <p className={styles.popupTitle}>{restaurant.name}</p>
                <p className={styles.popupMeta}>{restaurant.address}</p>
                <p className={styles.popupMeta}>
                  {formatLiters(restaurant.liters)} reciclados
                </p>
              </Popup>
            </Marker>
          ))}

          {showTruck && truckRoute ? (
            <Marker position={truckPosition} icon={TRUCK_ICON}>
              <Popup>
                <p className={styles.popupTitle}>{truckRoute.name}</p>
                <p className={styles.popupMeta}>
                  Camión {truckRoute.truck} · {truckRoute.driver}
                </p>
                <p className={styles.popupMeta}>
                  {ROUTE_STATUS_LABEL[truckRoute.status]}
                </p>
              </Popup>
            </Marker>
          ) : null}
        </MapContainer>
      </div>

      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <span
            className={styles.legendSwatch}
            style={{ background: '#039855' }}
            aria-hidden
          />
          Restaurantes ({restaurants.length})
        </span>
        {showTruck && truckRoute ? (
          <span className={styles.legendItem}>
            <span
              className={styles.legendSwatch}
              style={{ background: '#2e90fa' }}
              aria-hidden
            />
            Camión en ruta
          </span>
        ) : null}
        {routes.length > 0 ? (
          <span className={styles.legendItem}>
            <span
              className={styles.legendSwatch}
              style={{ background: '#f79009' }}
              aria-hidden
            />
            Rutas programadas
          </span>
        ) : null}
      </div>
    </div>
  )
}
