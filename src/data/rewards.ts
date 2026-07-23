import type { Reward } from '@/types'

/** Catálogo de canje. Ordenado por costo ascendente. */
export const REWARDS: Reward[] = [
  {
    id: 'rw_voucher10',
    name: 'Voucher de insumos $10',
    description: 'Descuento aplicable en proveedores aliados del programa.',
    cost: 1000,
    icon: 'ticket',
  },
  {
    id: 'rw_publicidad',
    name: 'Publicidad municipal',
    description:
      'Tu restaurante aparece en las campañas ambientales del municipio.',
    cost: 1800,
    icon: 'megaphone',
  },
  {
    id: 'rw_voucher25',
    name: 'Voucher de insumos $25',
    description: 'Descuento aplicable en proveedores aliados del programa.',
    cost: 2500,
    icon: 'shopping',
  },
  {
    id: 'rw_mantenimiento',
    name: 'Mantenimiento de freidoras',
    description: 'Una visita técnica anual sin costo para tu cocina.',
    cost: 3500,
    icon: 'wrench',
  },
  {
    id: 'rw_certificado',
    name: 'Certificado Restaurante Verde',
    description: 'Sello oficial y placa física para exhibir en tu local.',
    cost: 5000,
    icon: 'award',
  },
  {
    id: 'rw_arboles',
    name: 'Reforestación a tu nombre',
    description: 'El municipio siembra 50 árboles a nombre de tu restaurante.',
    cost: 7500,
    icon: 'leaf',
  },
]

export function findReward(id: string): Reward | undefined {
  return REWARDS.find((r) => r.id === id)
}
