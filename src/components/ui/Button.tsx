import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styles from './Button.module.css'

type Variant = 'primary' | 'secondary' | 'ghost' | 'soft' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface BaseProps {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
  icon?: ReactNode
  children?: ReactNode
  className?: string
}

interface ButtonProps
  extends BaseProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  loading?: boolean
}

function classes({
  variant = 'primary',
  size = 'md',
  fullWidth,
  className,
}: BaseProps) {
  return [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth ? styles.full : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth,
  icon,
  loading,
  children,
  className,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={classes({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <span className={styles.spinner} aria-hidden /> : icon}
      {children}
    </button>
  )
}

interface ButtonLinkProps extends BaseProps {
  to: string
}

/** Mismo aspecto que Button, pero navega con react-router. */
export function ButtonLink({
  to,
  variant = 'primary',
  size = 'md',
  fullWidth,
  icon,
  children,
  className,
}: ButtonLinkProps) {
  return (
    <Link
      to={to}
      className={classes({ variant, size, fullWidth, className })}
    >
      {icon}
      {children}
    </Link>
  )
}
