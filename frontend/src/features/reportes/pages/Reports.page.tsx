import { Filter, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { format, startOfMonth } from 'date-fns'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { OperationsSummary } from '@/features/reportes/components/OperationsSummary'
import { TopProductsReport } from '@/features/reportes/components/TopProductsReport'
import {
  useOperationsReport,
  useTopSellingProducts,
} from '@/features/reportes/hooks/useReports'

interface ReportFilters {
  desde: string
  hasta: string
  limite: number
}

function initialFilters(): ReportFilters {
  const today = new Date()
  return {
    desde: format(startOfMonth(today), 'yyyy-MM-dd'),
    hasta: format(today, 'yyyy-MM-dd'),
    limite: 10,
  }
}

export function ReportsPage() {
  const [draftFilters, setDraftFilters] = useState(initialFilters)
  const [filters, setFilters] = useState(initialFilters)
  const role = useAuthStore((state) => state.user?.rol)
  const isAdministrator = role === 'administrador'
  const range = { desde: filters.desde, hasta: filters.hasta }
  const operationsQuery = useOperationsReport(range, isAdministrator)
  const topProductsQuery = useTopSellingProducts(range, filters.limite)
  const hasMissingDates = !draftFilters.desde || !draftFilters.hasta
  const hasInvalidRange =
    hasMissingDates || draftFilters.desde > draftFilters.hasta
  const hasChanges =
    draftFilters.desde !== filters.desde ||
    draftFilters.hasta !== filters.hasta ||
    draftFilters.limite !== filters.limite

  const refreshReports = () => {
    if (isAdministrator) void operationsQuery.refetch()
    void topProductsQuery.refetch()
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Análisis"
        title="Reportes"
        description="Analiza operaciones y productos vendidos utilizando información calculada por el backend."
        actions={
          <Button variant="secondary" onClick={refreshReports}>
            <RefreshCw aria-hidden="true" className="size-4" />
            Actualizar
          </Button>
        }
      />

      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter aria-hidden="true" className="text-brand size-4" />
          <h2 className="font-semibold">Periodo del reporte</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-[1fr_1fr_180px_auto] md:items-start">
          <div>
            <label
              htmlFor="report-from"
              className="text-secondary mb-1.5 block text-xs font-medium"
            >
              Desde
            </label>
            <Input
              id="report-from"
              type="date"
              value={draftFilters.desde}
              max={draftFilters.hasta}
              onChange={(event) =>
                setDraftFilters((current) => ({
                  ...current,
                  desde: event.target.value,
                }))
              }
            />
          </div>
          <div>
            <label
              htmlFor="report-to"
              className="text-secondary mb-1.5 block text-xs font-medium"
            >
              Hasta
            </label>
            <Input
              id="report-to"
              type="date"
              value={draftFilters.hasta}
              min={draftFilters.desde}
              onChange={(event) =>
                setDraftFilters((current) => ({
                  ...current,
                  hasta: event.target.value,
                }))
              }
            />
          </div>
          <div>
            <label
              htmlFor="report-limit"
              className="text-secondary mb-1.5 block text-xs font-medium"
            >
              Ranking
            </label>
            <Select
              id="report-limit"
              value={draftFilters.limite}
              onChange={(event) =>
                setDraftFilters((current) => ({
                  ...current,
                  limite: Number(event.target.value),
                }))
              }
            >
              <option value={5}>Top 5</option>
              <option value={10}>Top 10</option>
              <option value={20}>Top 20</option>
              <option value={50}>Top 50</option>
            </Select>
          </div>
          <Button
            onClick={() => setFilters(draftFilters)}
            disabled={hasInvalidRange || !hasChanges}
            className="md:mt-[1.375rem]"
          >
            Aplicar filtros
          </Button>
        </div>
        {hasInvalidRange ? (
          <p role="alert" className="text-error mt-3 text-sm">
            {hasMissingDates
              ? 'Selecciona una fecha inicial y una fecha final.'
              : 'La fecha inicial no puede ser posterior a la fecha final.'}
          </p>
        ) : null}
      </Card>

      {isAdministrator ? (
        <section aria-labelledby="operations-report-title">
          <div className="mb-4">
            <h2 id="operations-report-title" className="text-lg font-semibold">
              Resumen de operaciones
            </h2>
            <p className="text-secondary mt-1 text-sm">
              Operaciones, unidades e importes del periodo seleccionado.
            </p>
          </div>
          {operationsQuery.isPending ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <Skeleton className="h-44 w-full" />
              <Skeleton className="h-44 w-full" />
            </div>
          ) : operationsQuery.isError ? (
            <ErrorState
              description={operationsQuery.error.message}
              onRetry={() => void operationsQuery.refetch()}
            />
          ) : operationsQuery.data ? (
            <OperationsSummary report={operationsQuery.data} />
          ) : null}
        </section>
      ) : null}

      <section aria-labelledby="top-products-title">
        <div className="mb-4">
          <h2 id="top-products-title" className="text-lg font-semibold">
            Productos más vendidos
          </h2>
          <p className="text-secondary mt-1 text-sm">
            Ranking real según las salidas confirmadas del periodo.
          </p>
        </div>
        {topProductsQuery.isPending ? (
          <div className="grid gap-5 xl:grid-cols-2">
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        ) : topProductsQuery.isError ? (
          <ErrorState
            description={topProductsQuery.error.message}
            onRetry={() => void topProductsQuery.refetch()}
          />
        ) : topProductsQuery.data.length === 0 ? (
          <Card>
            <EmptyState
              title="Sin ventas en el periodo"
              description="No existen salidas confirmadas para construir el ranking seleccionado."
            />
          </Card>
        ) : (
          <TopProductsReport products={topProductsQuery.data} />
        )}
      </section>
    </div>
  )
}
