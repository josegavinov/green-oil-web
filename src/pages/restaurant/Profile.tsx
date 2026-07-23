import { useState } from 'react'
import type { FormEvent } from 'react'
import { CalendarDays, Mail, MapPin, Phone, Save } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { PageHeader } from '@/components/layout/PageHeader'
import { levelForPoints } from '@/lib/impact'
import { formatDateLong, formatLiters, formatNumber } from '@/lib/format'
import utils from '@/styles/utils.module.css'

export function Profile() {
  const { account, updateProfile } = useApp()
  const { notify } = useToast()

  const [form, setForm] = useState(() => ({
    name: account?.name ?? '',
    email: account?.email ?? '',
    phone: account?.phone ?? '',
    address: account?.address ?? '',
  }))
  const [error, setError] = useState<string | null>(null)

  if (!account) return null

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError(null)

    if (form.name.trim().length < 3) {
      setError('El nombre debe tener al menos 3 caracteres.')
      return
    }

    const result = updateProfile({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    })

    if (!result.ok) {
      setError(result.error ?? 'No pudimos guardar los cambios.')
      return
    }

    notify('Perfil actualizado.', 'success')
  }

  const update = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  return (
    <div className={utils.stack}>
      <PageHeader
        title="Perfil"
        description="Datos de contacto que el municipio usa para coordinar las recolecciones."
      />

      <div className={utils.split}>
        <Card>
          <CardHeader title="Datos generales" />
          <CardBody>
            <form
              onSubmit={handleSubmit}
              className={utils.stackTight}
              noValidate
            >
              <Field
                label="Nombre del restaurante"
                autoComplete="organization"
                value={form.name}
                onChange={(e) => update('name')(e.target.value)}
              />
              <Field
                label="Correo electrónico"
                type="email"
                autoComplete="email"
                leadingIcon={<Mail size={17} />}
                value={form.email}
                onChange={(e) => update('email')(e.target.value)}
              />
              <Field
                label="Teléfono"
                type="tel"
                autoComplete="tel"
                leadingIcon={<Phone size={17} />}
                value={form.phone}
                onChange={(e) => update('phone')(e.target.value)}
              />
              <Field
                label="Dirección"
                autoComplete="street-address"
                leadingIcon={<MapPin size={17} />}
                value={form.address}
                onChange={(e) => update('address')(e.target.value)}
                error={error ?? undefined}
              />

              <div>
                <Button type="submit" icon={<Save size={17} />}>
                  Guardar cambios
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Resumen de la cuenta" />
          <CardBody>
            <div className={utils.stackTight}>
              <div className={utils.row}>
                <Badge tone="success" dot>
                  Nivel {levelForPoints(account.points)}
                </Badge>
                <Badge tone="neutral">
                  {formatNumber(account.points)} puntos
                </Badge>
              </div>

              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                Has entregado <strong>{formatLiters(account.liters)}</strong> de
                aceite usado en {account.pickups.length} recolecciones.
              </p>

              <div className={utils.row}>
                <CalendarDays size={16} aria-hidden />
                <span
                  style={{
                    fontSize: 'var(--text-sm)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Miembro desde {formatDateLong(account.createdAt.slice(0, 10))}
                </span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
