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
import { pointsForLiters } from '@/lib/impact'
import { buildSeedAccounts, SEED_VERSION } from '@/data/seed'
import { DEMO_CREDENTIALS } from '@/data/seed'
import { findReward } from '@/data/rewards'
import { CITY_CENTER } from '@/data/routes'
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
      setAccounts((prev) =>
        prev.map((a) => (a.id === id ? update(a) : a)),
      )
    },
    [],
  )

  const register = useCallback(
    (input: RegisterInput): ActionResult => {
      const email = normalizeEmail(input.email)

      if (accounts.some((a) => normalizeEmail(a.email) === email)) {
        return { ok: false, error: 'Ya existe una cuenta con ese correo.' }
      }

      // Dispersión determinista alrededor del centro para el mapa.
      const spread = 0.05
      const newAccount: Account = {
        id: createId('acc'),
        role: input.role,
        name: input.name.trim(),
        email,
        password: input.password,
        phone: input.phone.trim(),
        address: input.address.trim(),
        lat: CITY_CENTER[0] + (Math.random() - 0.5) * spread,
        lng: CITY_CENTER[1] + (Math.random() - 0.5) * spread,
        createdAt: new Date().toISOString(),
        liters: 0,
        points: 0,
        pickups: [],
        redemptions: [],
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
        return {
          ok: false,
          error: 'No encontramos una cuenta con ese correo.',
        }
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
        if (taken) {
          return { ok: false, error: 'Ese correo ya está en uso.' }
        }
      }

      patchAccount(account.id, (current) => ({ ...current, ...patch }))
      return { ok: true }
    },
    [account, accounts, patchAccount],
  )

  const requestPickup = useCallback(
    ({ liters, date }: { liters: number; date: string }): ActionResult => {
      if (!account) return { ok: false, error: 'No hay sesión activa.' }
      if (!Number.isFinite(liters) || liters <= 0) {
        return { ok: false, error: 'Ingresa una cantidad de litros mayor a 0.' }
      }
      if (liters > 2000) {
        return { ok: false, error: 'El máximo por solicitud es 2.000 litros.' }
      }

      const points = pointsForLiters(liters)

      patchAccount(account.id, (current) => ({
        ...current,
        liters: current.liters + liters,
        points: current.points + points,
        pickups: [
          ...current.pickups,
          {
            id: createId('pk'),
            date,
            liters,
            points,
            status: 'pendiente',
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
          return next ? { ...p, status: next } : p
        }),
      }))
    },
    [patchAccount],
  )

  const cancelPickup = useCallback(
    (pickupId: string) => {
      if (!account) return

      const target = account.pickups.find((p) => p.id === pickupId)
      if (!target) return

      patchAccount(account.id, (current) => ({
        ...current,
        // Al cancelar se revierten los litros y puntos que otorgó.
        liters: Math.max(current.liters - target.liters, 0),
        points: Math.max(current.points - target.points, 0),
        pickups: current.pickups.filter((p) => p.id !== pickupId),
      }))
    },
    [account, patchAccount],
  )

  const redeem = useCallback(
    (rewardId: string): ActionResult => {
      if (!account) return { ok: false, error: 'No hay sesión activa.' }

      const reward = findReward(rewardId)
      if (!reward) return { ok: false, error: 'Recompensa no disponible.' }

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
            date: new Date().toISOString().slice(0, 10),
            rewardId: reward.id,
            rewardName: reward.name,
            points: reward.cost,
          },
        ],
      }))

      return { ok: true }
    },
    [account, patchAccount],
  )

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
      cancelPickup,
      redeem,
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
      cancelPickup,
      redeem,
      resetDemo,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
