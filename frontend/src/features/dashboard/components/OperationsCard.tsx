import { ArrowDownToLine, ArrowUpFromLine } from 'lucide-react'

import { Card } from '@/components/ui/Card'
import type { PeriodIndicators } from '@/features/dashboard/types/dashboard.types'
import { formatCurrency, formatInteger } from '@/utils/formatters'

interface OperationsCardProps {
  period: PeriodIndicators
  title: string
}

export function OperationsCard({ period, title }: OperationsCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="border-default border-b px-5 py-4">
        <h3 className="font-semibold">{title}</h3>
      </div>
      <dl className="grid sm:grid-cols-2">
        <div className="sm:border-default p-5 sm:border-r">
          <div className="mb-4 flex items-center gap-3">
            <span className="bg-success-bg text-success flex size-9 items-center justify-center rounded-md">
              <ArrowDownToLine aria-hidden="true" className="size-5" />
            </span>
            <dt className="font-medium">Entradas</dt>
          </div>
          <dd>
            <p className="text-2xl font-bold">
              {formatInteger(period.entradas)}
            </p>
            <p className="text-secondary mt-1 text-sm">
              operaciones registradas
            </p>
            <p className="text-success mt-4 text-sm font-semibold">
              {formatCurrency(period.totalEntradas)}
            </p>
          </dd>
        </div>

        <div className="border-default border-t p-5 sm:border-t-0">
          <div className="mb-4 flex items-center gap-3">
            <span className="bg-info-bg text-info flex size-9 items-center justify-center rounded-md">
              <ArrowUpFromLine aria-hidden="true" className="size-5" />
            </span>
            <dt className="font-medium">Salidas</dt>
          </div>
          <dd>
            <p className="text-2xl font-bold">
              {formatInteger(period.salidas)}
            </p>
            <p className="text-secondary mt-1 text-sm">
              operaciones registradas
            </p>
            <p className="text-info mt-4 text-sm font-semibold">
              {formatCurrency(period.totalSalidas)}
            </p>
          </dd>
        </div>
      </dl>
    </Card>
  )
}
