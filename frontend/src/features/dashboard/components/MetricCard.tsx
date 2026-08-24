import type { LucideIcon } from 'lucide-react'

import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'

interface MetricCardProps {
  icon: LucideIcon
  label: string
  tone?: 'brand' | 'success' | 'warning' | 'error' | 'info'
  value: string
}

const toneClasses = {
  brand: 'bg-brand-light text-brand',
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  error: 'bg-error-bg text-error',
  info: 'bg-info-bg text-info',
} as const

export function MetricCard({
  icon: Icon,
  label,
  tone = 'brand',
  value,
}: MetricCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-secondary text-sm font-medium">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
        </div>
        <div
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-md',
            toneClasses[tone],
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </div>
      </div>
    </Card>
  )
}
