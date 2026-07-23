import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Account, Role } from '@/types'
import {
  STORAGE_KEYS,
  createId,
  readStorage,
  removeStorage,
  writeStorage,
} from '@/lib/storage'
import {
  levelForPoints,
  meetsLevel,
  pendingCertificates,
  pointsForLiters,
} from '@/lib/impact'
import { todayIso } from '@/lib/format'
import { buildSeedAccounts, DEMO_CREDENTIALS, SEED_VERSION } from '@/data/seed'
import { findReward } from '@/data/rewards'
import { cityCenter, DEFAULT_CITY_ID } from '@/data/cities'
import {
  AppContext,
  PICKUP_FLOW,
  type ActionResult,
  type AppContextValue,
  type RegisterInput,
} from './app-context'

/**
 * Carga las cuentas desde localStorage y siembra las de demostración
 * la primera vez (o cuando sube SEED_VERSION). Las cuentas creadas por
 * el usuario (isDemo === false) siempre se conservan.
 */
function loadAccounts(): Account[] {
  const storedVersion = readStorage<number>(STORAGE_KEYS.seedVersion, 0)
  const stored = readStorage<Account[]>(STORAGE_KEYS.accounts, [])

  if (storedVersion === SEED_VERSION && stored.length > 0) {
    return stored
  }

  const custom = stored.filter((a) => !a.isDemo)
  const accounts = [...buildSeedAccounts(), ...custom]

  writeStorage(STORAGE_KEYS.accounts, accounts)
  writeStorage(STORAGE_KEYS.seedVersion, SEED_VERSION)

  return accounts
}

const normalizeEmail = (email: string) => email.trim().toLowerCase()

export function AppProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>(loadAccounts)
  const [sessionId, setSessionId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.session, null),
  )

  useEffect(() => {
    writeStorage(STORAGE_KEYS.accounts, accounts)
  }, [accounts])

  useEffect(() => {
    if (sessionId) writeStorage(STORAGE_KEYS.session, sessionId)
    else removeStorage(STORAGE_KEYS.session)
  }, [sessionId])

  const account = useMemo(
    () => accounts.find((a) => a.id === sessionId) ?? null,
    [accounts, sessionId],
  )

  /** Aplica un cambio sobre una cuenta concreta. */
  const patchAccount = useCallback(
    (id: string, update: (current: Account) => Account) => {
      setAccounts((prev) => prev.map((a) => (a.id === id ? update(a) : a)))
    },
    [],
  )

  /* ==========================================================
     Sesión
     ========================================================== */

  const register = useCallback(
    (input: RegisterInput): ActionResult => {
      const email = normalizeEmail(input.email)

      if (accounts.some((a) => normalizeEmail(a.email) === email)) {
        return { ok: false, error: 'Ya existe una cuenta con ese correo.' }
      }

      const cityId = input.cityId || DEFAULT_CITY_ID
      const [lat, lng] = cityCenter(cityId)
      // Dispersión alrededor del centro de su ciudad, para el mapa.
      const spread = 0.05

      const newAccount: Account = {
        id: createId('acc'),
        role: input.role,
        cityId,
        name: input.name.trim(),
        email,
        password: input.password,
        phone: input.phone.trim(),
        address: input.address.trim(),
        lat: lat + (Math.random() - 0.5) * spread,
        lng: lng + (Math.random() - 0.5) * spread,
        createdAt: new Date().toISOString(),
        liters: 0,
        points: 0,
        lifetimePoints: 0,
        pickups: [],
        redemptions: [],
        // Bronce se entrega al ingresar al programa.
        certificates:
          input.role === 'restaurant'
            ? [{ level: 'Bronce', date: todayIso() }]
            : [],
        isDemo: false,
      }

      setAccounts((prev) => [...prev, newAccount])
      // Registro con auto-login: en el mockup había que volver a entrar.
      setSessionId(newAccount.id)

      return { ok: true, role: newAccount.role }
    },
    [accounts],
  )

  const login = useCallback(
    (email: string, password: string): ActionResult => {
      const target = accounts.find(
        (a) => normalizeEmail(a.email) === normalizeEmail(email),
      )

      if (!target) {
        return { ok: false, error: 'No encontramos una cuenta con ese correo.' }
      }
      if (target.password !== password) {
        return { ok: false, error: 'La contraseña no coincide.' }
      }

      setSessionId(target.id)
      return { ok: true, role: target.role }
    },
    [accounts],
  )

  const loginAsDemo = useCallback(
    (role: Role) => {
      const credentials =
        role === 'city' ? DEMO_CREDENTIALS.city : DEMO_CREDENTIALS.restaurant
      return login(credentials.email, credentials.password)
    },
    [login],
  )

  const logout = useCallback(() => setSessionId(null), [])

  const updateProfile = useCallback(
    (patch: Partial<Omit<Account, 'id' | 'role'>>): ActionResult => {
      if (!account) return { ok: false, error: 'No hay sesión activa.' }

      if (patch.email) {
        const email = normalizeEmail(patch.email)
        const taken = accounts.some(
          (a) => a.id !== account.id && normalizeEmail(a.email) === email,
        )
        if (taken) return { ok: false, error: 'Ese correo ya está en uso.' }
      }

      patchAccount(account.id, (current) => ({ ...current, ...patch }))
      return { ok: true }
    },
    [account, accounts, patchAccount],
  )

  /* ==========================================================
     Recolecciones
     ========================================================== */

  const requestPickup = useCallback(
    ({ liters, date }: { liters: number; date: string }): ActionResult => {
      if (!account) return { ok: false, error: 'No hay sesión activa.' }
      if (!Number.isFinite(liters) || liters <= 0) {
        return { ok: false, error: 'Ingresa una cantidad de litros mayor a 0.' }
      }
      if (liters > 2000) {
        return { ok: false, error: 'El máximo por solicitud es 2.000 litros.' }
      }

      patchAccount(account.id, (current) => ({
        ...current,
        // Ni litros ni puntos se tocan: eso ocurre al confirmar.
        pickups: [
          ...current.pickups,
          {
            id: createId('pk'),
            date,
            requestedLiters: liters,
            collectedLiters: null,
            points: 0,
            status: 'pendiente',
            collectedAt: null,
          },
        ],
      }))

      return { ok: true }
    },
    [account, patchAccount],
  )

  const advancePickup = useCallback(
    (accountId: string, pickupId: string) => {
      patchAccount(accountId, (current) => ({
        ...current,
        pickups: current.pickups.map((p) => {
          if (p.id !== pickupId) return p
          const next = PICKUP_FLOW[PICKUP_FLOW.indexOf(p.status) + 1]
          // El salto a "recolectada" exige confirmPickup: nunca se hace aquí.
          if (!next || next === 'recolectada') return p
          return { ...p, status: next }
        }),
      }))
    },
    [patchAccount],
  )

  const confirmPickup = useCallback(
    (
      accountId: string,
      pickupId: string,
      collectedLiters: number,
    ): ActionResult => {
      if (!Number.isFinite(collectedLiters) || collectedLiters <= 0) {
        return { ok: false, error: 'Ingresa los litros pesados.' }
      }
      if (collectedLiters > 2000) {
        return { ok: false, error: 'El máximo por recolección es 2.000 litros.' }
      }

      const target = accounts.find((a) => a.id === accountId)
      const pickup = target?.pickups.find((p) => p.id === pickupId)

      if (!target || !pickup) {
        return { ok: false, error: 'No encontramos esa solicitud.' }
      }
      if (pickup.status === 'recolectada') {
        return { ok: false, error: 'Esa recolección ya fue confirmada.' }
      }

      const earned = pointsForLiters(collectedLiters)
      const today = todayIso()

      patchAccount(accountId, (current) => {
        const lifetimePoints = current.lifetimePoints + earned
        return {
          ...current,
          liters: current.liters + collectedLiters,
          points: current.points + earned,
          lifetimePoints,
          // Certificados nuevos si esta entrega hizo subir de nivel.
          certificates: [
            ...current.certificates,
            ...pendingCertificates(lifetimePoints, current.certificates, today),
          ],
          pickups: current.pickups.map((p) =>
            p.id === pickupId
              ? {
                  ...p,
                  collectedLiters,
                  points: earned,
                  status: 'recolectada' as const,
                  collectedAt: today,
                }
              : p,
          ),
        }
      })

      return { ok: true }
    },
    [accounts, patchAccount],
  )

  const cancelPickup = useCallback(
    (pickupId: string): ActionResult => {
      if (!account) return { ok: false, error: 'No hay sesión activa.' }

      const target = account.pickups.find((p) => p.id === pickupId)
      if (!target) return { ok: false, error: 'No encontramos esa solicitud.' }

      // Una vez que el camión salió, cancelar deja al conductor con una
      // parada fantasma: a partir de "en ruta" el retiro lo maneja el municipio.
      if (target.status === 'en_ruta' || target.status === 'recolectada') {
        return {
          ok: false,
          error:
            'La recolección ya está en ruta. Comunícate con el municipio para anularla.',
        }
      }

      // Como los puntos aún no se acreditaron, no hay nada que revertir.
      patchAccount(account.id, (current) => ({
        ...current,
        pickups: current.pickups.filter((p) => p.id !== pickupId),
      }))

      return { ok: true }
    },
    [account, patchAccount],
  )

  /* ==========================================================
     Recompensas
     ========================================================== */

  const redeem = useCallback(
    (rewardId: string): ActionResult => {
      if (!account) return { ok: false, error: 'No hay sesión activa.' }

      const reward = findReward(rewardId)
      if (!reward) return { ok: false, error: 'Recompensa no disponible.' }

      // El nivel se calcula sobre los puntos históricos: canjear no degrada.
      const level = levelForPoints(account.lifetimePoints)
      if (!meetsLevel(level, reward.minLevel)) {
        return {
          ok: false,
          error: `Necesitas nivel ${reward.minLevel} para canjear esta recompensa.`,
        }
      }

      if (account.points < reward.cost) {
        const missing = reward.cost - account.points
        return {
          ok: false,
          error: `Te faltan ${missing.toLocaleString('es-EC')} puntos.`,
        }
      }

      patchAccount(account.id, (current) => ({
        ...current,
        points: current.points - reward.cost,
        redemptions: [
          ...current.redemptions,
          {
            id: createId('rd'),
            date: todayIso(),
            rewardId: reward.id,
            rewardName: reward.name,
            points: reward.cost,
            // Queda a la espera de que el municipio confirme la entrega.
            status: 'solicitado',
            deliveredAt: null,
          },
        ],
      }))

      return { ok: true }
    },
    [account, patchAccount],
  )

  const deliverRedemption = useCallback(
    (accountId: string, redemptionId: string) => {
      patchAccount(accountId, (current) => ({
        ...current,
        redemptions: current.redemptions.map((r) =>
          r.id === redemptionId
            ? { ...r, status: 'entregado' as const, deliveredAt: todayIso() }
            : r,
        ),
      }))
    },
    [patchAccount],
  )

  /* ==========================================================
     Demo
     ========================================================== */

  const resetDemo = useCallback(() => {
    const fresh = buildSeedAccounts()
    setAccounts(fresh)
    setSessionId(null)
    writeStorage(STORAGE_KEYS.accounts, fresh)
    writeStorage(STORAGE_KEYS.seedVersion, SEED_VERSION)
  }, [])

  const value = useMemo<AppContextValue>(
    () => ({
      accounts,
      account,
      isAuthenticated: account !== null,
      register,
      login,
      loginAsDemo,
      logout,
      updateProfile,
      requestPickup,
      advancePickup,
      confirmPickup,
      cancelPickup,
      redeem,
      deliverRedemption,
      resetDemo,
    }),
    [
      accounts,
      account,
      register,
      login,
      loginAsDemo,
      logout,
      updateProfile,
      requestPickup,
      advancePickup,
      confirmPickup,
      cancelPickup,
      redeem,
      deliverRedemption,
      resetDemo,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
