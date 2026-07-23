import { Compass } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Logo } from '@/components/ui/Logo'

export function NotFound() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--space-6)',
        padding: 'var(--space-6)',
      }}
    >
      <Logo size="lg" />
      <EmptyState
        icon={Compass}
        title="Página no encontrada"
        description="El enlace que abriste no existe o cambió de dirección."
        action={<ButtonLink to="/">Volver al inicio</ButtonLink>}
      />
    </div>
  )
}
