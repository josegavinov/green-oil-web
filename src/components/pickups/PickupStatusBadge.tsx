import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { PICKUP_STATUS_LABEL } from '@/store/app-context'
import type { PickupStatus } from '@/types'

const TONES: Record<PickupStatus, BadgeTone> = {
  pendiente: 'warning',
  programada: 'info',
  en_ruta: 'brand',
  recolectada: 'success',
}

export function PickupStatusBadge({ status }: { status: PickupStatus }) {
  return (
    <Badge tone={TONES[status]} dot>
      {PICKUP_STATUS_LABEL[status]}
    </Badge>
  )
}
