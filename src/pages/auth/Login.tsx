import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, Building2, Mail, Store, Zap } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { ROLE_HOME } from '@/components/layout/navigation'
import { DEMO_CREDENTIALS } from '@/data/seed'
import type { Role } from '@/types'
import { AuthLayout, authStyles as styles } from './AuthLayout'

export function Login() {
  const { login, loginAsDemo, account } = useApp()
  const { notify } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  // Si ya hay sesión, no tiene sentido mostrar el formulario.
  if (account) {
    return <Navigate to={ROLE_HOME[account.role]} replace />
  }

  const goToApp = (role: Role) => {
    const from = (location.state as { from?: string } | null)?.from
    navigate(from ?? ROLE_HOME[role], { replace: true })
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError(null)

    if (!email.trim()) {
      setError('Ingresa tu correo electrónico.')
      return
    }
    if (!password) {
      setError('Ingresa tu contraseña.')
      return
    }

    const result = login(email, password)
    if (!result.ok) {
      setError(result.error ?? 'No pudimos iniciar sesión.')
      return
    }

    notify('Sesión iniciada. ¡Bienvenido de vuelta!', 'success')
    goToApp(result.role ?? 'restaurant')
  }

  const handleDemo = (role: Role) => {
    const result = loginAsDemo(role)
    if (!result.ok) {
      setError(result.error ?? 'No pudimos abrir la cuenta de demostración.')
      return
    }
    notify(
      role === 'city'
        ? 'Entraste como Municipio.'
        : 'Entraste como Restaurante El Buen Sabor.',
      'success',
    )
    navigate(ROLE_HOME[role], { replace: true })
  }

  return (
    <AuthLayout
      title="Bienvenido de vuelta"
      subtitle="Ingresa para gestionar tus recolecciones y recompensas."
      asideTitle={
        <>
          Recicla aceite.
          <br />
          Gana recompensas.
        </>
      }
      asideText="La plataforma que conecta restaurantes con el municipio para transformar aceite vegetal usado en beneficios ambientales y económicos."
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {error ? (
          <div className={styles.alert} role="alert">
            <AlertCircle size={17} aria-hidden />
            {error}
          </div>
        ) : null}

        <Field
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="correo@empresa.com"
          leadingIcon={<Mail size={17} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Field
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button type="submit" size="lg" fullWidth>
          Ingresar
        </Button>
      </form>

      <p className={styles.footerText}>
        ¿No tienes cuenta? <Link to="/registro">Crear cuenta</Link>
      </p>

      <div className={styles.demoBox}>
        <p className={styles.demoTitle}>
          <Zap size={15} aria-hidden />
          Acceso rápido para demostración
        </p>
        <p className={styles.demoText}>
          Entra sin registrarte con cuentas ya cargadas de datos. Ambas usan
          la contraseña <strong>{DEMO_CREDENTIALS.restaurant.password}</strong>.
        </p>
        <div className={styles.demoButtons}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleDemo('restaurant')}
            icon={<Store size={16} />}
          >
            Restaurante
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleDemo('city')}
            icon={<Building2 size={16} />}
          >
            Municipio
          </Button>
        </div>
      </div>
    </AuthLayout>
  )
}
