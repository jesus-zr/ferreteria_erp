import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ClipboardList,
  PackageCheck,
} from 'lucide-react'

import { Card } from '@/components/ui/Card'
import type { OperationsReport } from '@/features/reportes/types/report.types'
import { formatCurrency, formatInteger } from '@/utils/formatters'

interface OperationsSummaryProps {
  report: OperationsReport
}

export function OperationsSummary({ report }: OperationsSummaryProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-5">
        <div className="flex items-center gap-3">
          <span className="bg-success-bg text-success flex size-10 items-center justify-center rounded-md">
            <ArrowDownToLine aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h3 className="font-semibold">Entradas</h3>
            <p className="text-secondary text-xs">Abastecimiento confirmado</p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-secondary flex items-center gap-1.5 text-xs">
              <ClipboardList aria-hidden="true" className="size-3.5" />
              Operaciones
            </dt>
            <dd className="mt-2 text-xl font-bold tabular-nums">
              {formatInteger(report.entradas.operaciones)}
            </dd>
          </div>
          <div>
            <dt className="text-secondary flex items-center gap-1.5 text-xs">
              <PackageCheck aria-hidden="true" className="size-3.5" />
              Unidades
            </dt>
            <dd className="mt-2 text-xl font-bold tabular-nums">
              {formatInteger(report.entradas.unidades)}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-secondary text-xs">Importe total</dt>
            <dd className="mt-2 text-xl font-bold tabular-nums">
              {formatCurrency(report.entradas.total)}
            </dd>
          </div>
        </dl>
      </Card>

      <Card className="p-5">
        <div className="flex items-center gap-3">
          <span className="bg-info-bg text-info flex size-10 items-center justify-center rounded-md">
            <ArrowUpFromLine aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h3 className="font-semibold">Salidas</h3>
            <p className="text-secondary text-xs">Entregas confirmadas</p>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-secondary flex items-center gap-1.5 text-xs">
              <ClipboardList aria-hidden="true" className="size-3.5" />
              Operaciones
            </dt>
            <dd className="mt-2 text-xl font-bold tabular-nums">
              {formatInteger(report.salidas.operaciones)}
            </dd>
          </div>
          <div>
            <dt className="text-secondary flex items-center gap-1.5 text-xs">
              <PackageCheck aria-hidden="true" className="size-3.5" />
              Unidades
            </dt>
            <dd className="mt-2 text-xl font-bold tabular-nums">
              {formatInteger(report.salidas.unidades)}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-secondary text-xs">Importe total</dt>
            <dd className="mt-2 text-xl font-bold tabular-nums">
              {formatCurrency(report.salidas.total)}
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  )
}
