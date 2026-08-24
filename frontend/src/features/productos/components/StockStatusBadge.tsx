import { Badge } from '@/components/ui/Badge'
import type { StockStatus } from '@/features/productos/types/product.types'

const statusConfig = {
  sin_stock: { label: 'Sin stock', variant: 'error' },
  bajo: { label: 'Stock bajo', variant: 'warning' },
  disponible: { label: 'Disponible', variant: 'success' },
} as const

interface StockStatusBadgeProps {
  status: StockStatus
}

export function StockStatusBadge({ status }: StockStatusBadgeProps) {
  const config = statusConfig[status]
  return <Badge variant={config.variant}>{config.label}</Badge>
}
