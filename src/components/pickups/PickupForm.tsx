import { useState } from 'react'
import type { FormEvent } from 'react'
import { Truck } from 'lucide-react'
import { useApp } from '@/store/useApp'
import { useToast } from '@/store/useToast'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { pointsForLiters } from '@/lib/impact'
import { formatNumber, todayIso } from '@/lib/format'
import styles from './PickupForm.module.css'

const QUICK_AMOUNTS = [10, 20, 40, 60]

/** Formulario de solicitud de recolección, reutilizado en varias vistas. */
export function PickupForm({ onDone }: { onDone?: () => void }) {
  const { requestPickup } = useApp()
  const { notify } = useToast()

  const [liters, setLiters] = useState('')
  const [date, setDate] = useState(todayIso())
  const [error, setError] = useState<string | undefined>()

  const parsedLiters = Number(liters)
  const previewPoints =
    Number.isFinite(parsedLiters) && parsedLiters > 0
      ? pointsForLiters(parsedLiters)
      : 0

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError(undefined)

    const result = requestPickup({ liters: parsedLiters, date })

    if (!result.ok) {
      setError(result.error)
      return
    }

    notify(
      'Solicitud enviada. El municipio la confirmará y ahí se acreditan tus puntos.',
      'success',
    )
    setLiters('')
    setDate(todayIso())
    onDone?.()
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.grid}>
        <Field
          label="Cantidad de litros"
          type="number"
          min={1}
          max={2000}
          step={1}
          inputMode="numeric"
          placeholder="0"
          value={liters}
          error={error}
          onChange={(e) => {
            setLiters(e.target.value)
            setError(undefined)
          }}
        />
        <Field
          label="Fecha de entrega"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div className={styles.quick}>
        {QUICK_AMOUNTS.map((amount) => (
          <button
            key={amount}
            type="button"
            className={styles.quickChip}
            onClick={() => setLiters(String(amount))}
          >
            {amount} L
          </button>
        ))}
      </div>

      <div className={styles.preview}>
        <div>
          <span className={styles.previewLabel}>Puntos estimados</span>
          <p className={styles.previewNote}>
            Se acreditan al confirmar el peso real
          </p>
        </div>
        <span className={styles.previewValue}>
          +{formatNumber(previewPoints)}
        </span>
      </div>

      <Button type="submit" icon={<Truck size={17} />} fullWidth>
        Solicitar recolección
      </Button>
    </form>
  )
}
