import { useId, useState } from 'react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import styles from './Field.module.css'

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  error?: string
  hint?: string
  optional?: boolean
  leadingIcon?: ReactNode
  /** Mantiene la etiqueta para lectores de pantalla pero la oculta visualmente. */
  hideLabel?: boolean
}

export function Field({
  label,
  error,
  hint,
  optional,
  leadingIcon,
  hideLabel,
  type = 'text',
  ...rest
}: FieldProps) {
  const id = useId()
  const [revealed, setRevealed] = useState(false)

  const isPassword = type === 'password'
  const inputType = isPassword && revealed ? 'text' : type

  const describedBy = error
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined

  return (
    <div className={`${styles.field} ${error ? styles.invalid : ''}`}>
      <label
        className={hideLabel ? 'sr-only' : styles.label}
        htmlFor={id}
      >
        {label}
        {optional ? <span className={styles.optional}> (opcional)</span> : null}
      </label>

      <div className={styles.wrapper}>
        {leadingIcon ? (
          <span className={styles.leading} aria-hidden>
            {leadingIcon}
          </span>
        ) : null}

        <input
          id={id}
          type={inputType}
          className={[
            styles.input,
            leadingIcon ? styles.withLeading : '',
            isPassword ? styles.withTrailing : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...rest}
        />

        {isPassword ? (
          <button
            type="button"
            className={styles.trailing}
            onClick={() => setRevealed((v) => !v)}
            aria-label={
              revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'
            }
          >
            {revealed ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        ) : null}
      </div>

      {error ? (
        <p className={styles.error} id={`${id}-error`}>
          {error}
        </p>
      ) : hint ? (
        <p className={styles.hint} id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  label: string
  error?: string
  hint?: string
  children: ReactNode
}

export function SelectField({
  label,
  error,
  hint,
  children,
  ...rest
}: SelectFieldProps) {
  const id = useId()

  return (
    <div className={`${styles.field} ${error ? styles.invalid : ''}`}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <select id={id} className={styles.select} {...rest}>
        {children}
      </select>
      {error ? <p className={styles.error}>{error}</p> : null}
      {!error && hint ? <p className={styles.hint}>{hint}</p> : null}
    </div>
  )
}
