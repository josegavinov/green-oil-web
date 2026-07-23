import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle, Building2, Mail, Store } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { Button } from '@/components/ui/Button'
import { Field, SelectField } from '@/components/ui/Field'
import { ROLE_HOME } from '@/components/layout/navigation'
import { CITIES, DEFAULT_CITY_ID } from '@/data/cities'
import type { Role } from '@/types'
import { AuthLayout, authStyles as styles } from './AuthLayout'

interface FormState {
  name: string
  email: string
  phone: string
  address: string
  password: string
  confirm: string
}

const EMPTY: FormState = {
  name: '',
  email: '',
  phone: '',
  address: '',
  password: '',
  confirm: '',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Errors = Partial<Record<keyof FormState, string>>

function validate(form: FormState): Errors {
  const errors: Errors = {}

  if (form.name.trim().length < 3) {
    errors.name = 'Ingresa un nombre de al menos 3 caracteres.'
  }
  if (!EMAIL_PATTERN.test(form.email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido.'
  }
  if (form.phone.replace(/\D/g, '').length < 7) {
    errors.phone = 'Ingresa un teléfono válido.'
  }
  if (form.address.trim().length < 5) {
    errors.address = 'Ingresa una dirección.'
  }
  if (form.password.length < 6) {
    errors.password = 'Usa al menos 6 caracteres.'
  }
  if (form.confirm !== form.password) {
    errors.confirm = 'Las contraseñas no coinciden.'
  }

  return errors
}

const ROLE_OPTIONS: {
  value: Role
  label: string
  hint: string
  icon: typeof Store
}[] = [
  {
    value: 'restaurant',
    label: 'Restaurante',
    hint: 'Entrego aceite usado',
    icon: Store,
  },
  {
    value: 'city',
    label: 'Municipio',
    hint: 'Superviso el programa',
    icon: Building2,
  },
]

export function Register() {
  const { register, account } = useApp()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState<FormState>(EMPTY)
  const [role, setRole] = useState<Role>('restaurant')
  const [cityId, setCityId] = useState<string>(DEFAULT_CITY_ID)
  const [errors, setErrors] = useState<Errors>({})
  const [globalError, setGlobalError] = useState<string | null>(null)

  if (account) {
    return <Navigate to={ROLE_HOME[account.role]} replace />
  }

  const update = (key: keyof FormState) => (value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setGlobalError(null)

    const nextErrors = validate(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const result = register({
      name: form.name,
      email: form.email,
      password: form.password,
      phone: form.phone,
      address: form.address,
      role,
      cityId,
    })

    if (!result.ok) {
      setGlobalError(result.error ?? 'No pudimos crear la cuenta.')
      return
    }

    // Auto-login: la cuenta queda lista y entra directo al panel.
    notify('Cuenta creada. ¡Bienvenido a GreenOil!', 'success')
    navigate(ROLE_HOME[role], { replace: true })
  }

  return (
    <AuthLayout
      title="Crear cuenta"
      subtitle="Registra tu organización y empieza a operar en minutos."
      asideTitle="Únete al programa GreenOil"
      asideText="Cada litro de aceite que entregas evita que 1.000 litros de agua se contaminen. Nosotros lo recogemos y tú acumulas beneficios."
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {globalError ? (
          <div className={styles.alert} role="alert">
            <AlertCircle size={17} aria-hidden />
            {globalError}
          </div>
        ) : null}

        <div>
          <span className={styles.fieldLabel}>Tipo de cuenta</span>
          <div className={styles.roleGrid}>
            {ROLE_OPTIONS.map(({ value, label, hint, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setRole(value)}
                aria-pressed={role === value}
                className={`${styles.roleOption} ${
                  role === value ? styles.roleOptionActive : ''
                }`}
              >
                <span className={styles.roleName}>
                  <Icon size={16} aria-hidden />
                  {label}
                </span>
                <span className={styles.roleHint}>{hint}</span>
              </button>
            ))}
          </div>
        </div>

        <SelectField
          label="Ciudad"
          value={cityId}
          onChange={(e) => setCityId(e.target.value)}
          hint={
            role === 'city'
              ? 'Administrarás únicamente el programa de esta ciudad.'
              : 'Determina qué municipio recolecta tu aceite y con quién compites en el ranking.'
          }
        >
          {CITIES.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name} · {city.province}
            </option>
          ))}
        </SelectField>

        <Field
          label={role === 'city' ? 'Nombre de la entidad' : 'Nombre del restaurante'}
          placeholder={role === 'city' ? 'GAD Municipal' : 'Mi Restaurante'}
          autoComplete="organization"
          value={form.name}
          error={errors.name}
          onChange={(e) => update('name')(e.target.value)}
        />

        <Field
          label="Correo electrónico"
          type="email"
          autoComplete="email"
          placeholder="correo@empresa.com"
          leadingIcon={<Mail size={17} />}
          value={form.email}
          error={errors.email}
          onChange={(e) => update('email')(e.target.value)}
        />

        <div className={styles.formGrid}>
          <Field
            label="Teléfono"
            type="tel"
            autoComplete="tel"
            placeholder="099 123 4567"
            value={form.phone}
            error={errors.phone}
            onChange={(e) => update('phone')(e.target.value)}
          />
          <Field
            label="Dirección"
            autoComplete="street-address"
            placeholder="Av. Principal 123"
            value={form.address}
            error={errors.address}
            onChange={(e) => update('address')(e.target.value)}
          />
        </div>

        <div className={styles.formGrid}>
          <Field
            label="Contraseña"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            hint="Mínimo 6 caracteres"
            value={form.password}
            error={errors.password}
            onChange={(e) => update('password')(e.target.value)}
          />
          <Field
            label="Confirmar contraseña"
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={form.confirm}
            error={errors.confirm}
            onChange={(e) => update('confirm')(e.target.value)}
          />
        </div>

        <Button type="submit" size="lg" fullWidth>
          Crear cuenta e ingresar
        </Button>
      </form>

      <p className={styles.footerText}>
        ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
      </p>
    </AuthLayout>
  )
}
