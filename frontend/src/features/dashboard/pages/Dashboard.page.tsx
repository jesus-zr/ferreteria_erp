import {
  BellRing,
  Boxes,
  CircleDollarSign,
  PackageCheck,
  PackageX,
  RefreshCw,
  TriangleAlert,
} from 'lucide-react'

import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DashboardSkeleton } from '@/features/dashboard/components/DashboardSkeleton'
import { MetricCard } from '@/features/dashboard/components/MetricCard'
import { OperationsCard } from '@/features/dashboard/components/OperationsCard'
import { useDashboard } from '@/features/dashboard/hooks/useDashboard'
import {
  formatCurrency,
  formatGeneratedAt,
  formatInteger,
} from '@/utils/formatters'

export function DashboardPage() {
  const dashboardQuery = useDashboard()

  if (dashboardQuery.isLoading) {
    return <DashboardSkeleton />
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    return (
      <ErrorState
        title="No se pudo cargar el dashboard"
        description={dashboardQuery.error?.message}
        onRetry={() => void dashboardQuery.refetch()}
      />
    )
  }

  const dashboard = dashboardQuery.data

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Resumen general"
        title="Dashboard"
        description={`Información actualizada al ${formatGeneratedAt(dashboard.generadoEn)}.`}
        actions={
          <Button
            variant="secondary"
            onClick={() => void dashboardQuery.refetch()}
            isLoading={dashboardQuery.isFetching}
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Actualizar
          </Button>
        }
      />

      <section aria-labelledby="inventory-summary-title">
        <h2 id="inventory-summary-title" className="sr-only">
          Resumen de inventario
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            icon={PackageCheck}
            label="Productos activos"
            value={formatInteger(dashboard.productos.totalActivos)}
            tone="brand"
          />
          <MetricCard
            icon={TriangleAlert}
            label="Stock bajo"
            value={formatInteger(dashboard.productos.stockBajo)}
            tone="warning"
          />
          <MetricCard
            icon={PackageX}
            label="Sin stock"
            value={formatInteger(dashboard.productos.sinStock)}
            tone="error"
          />
          <MetricCard
            icon={BellRing}
            label="Alertas pendientes"
            value={formatInteger(dashboard.alertasPendientes)}
            tone={dashboard.alertasPendientes > 0 ? 'warning' : 'success'}
          />
        </div>
      </section>

      <section aria-labelledby="inventory-value-title">
        <div className="mb-4">
          <h2 id="inventory-value-title" className="text-lg font-semibold">
            Valorización del inventario
          </h2>
          <p className="text-secondary mt-1 text-sm">
            Importes calculados por el backend con el stock activo actual.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="flex items-center gap-4 p-5">
            <span className="bg-app-secondary text-secondary flex size-11 shrink-0 items-center justify-center rounded-md">
              <Boxes aria-hidden="true" className="size-6" />
            </span>
            <div>
              <p className="text-secondary text-sm font-medium">
                Valor a precio de compra
              </p>
              <p className="mt-1 text-2xl font-bold">
                {formatCurrency(dashboard.productos.valorCompra)}
              </p>
            </div>
          </Card>
          <Card className="flex items-center gap-4 p-5">
            <span className="bg-brand-light text-brand flex size-11 shrink-0 items-center justify-center rounded-md">
              <CircleDollarSign aria-hidden="true" className="size-6" />
            </span>
            <div>
              <p className="text-secondary text-sm font-medium">
                Valor a precio de venta
              </p>
              <p className="mt-1 text-2xl font-bold">
                {formatCurrency(dashboard.productos.valorVenta)}
              </p>
            </div>
          </Card>
        </div>
      </section>

      <section aria-labelledby="operations-title">
        <div className="mb-4">
          <h2 id="operations-title" className="text-lg font-semibold">
            Operaciones
          </h2>
          <p className="text-secondary mt-1 text-sm">
            Entradas y salidas confirmadas en el sistema.
          </p>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <OperationsCard
            title="Operaciones de hoy"
            period={dashboard.operacionesHoy}
          />
          <OperationsCard
            title="Operaciones del mes"
            period={dashboard.operacionesMes}
          />
        </div>
      </section>
    </div>
  )
}
