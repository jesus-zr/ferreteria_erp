import {
  BellRing,
  CircleCheck,
  Eye,
  SlidersHorizontal,
  TriangleAlert,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { Select } from '@/components/ui/Select'
import { AlertDetailModal } from '@/features/alertas/components/AlertDetailModal'
import { useAlerts, useAttendAlert } from '@/features/alertas/hooks/useAlerts'
import type {
  AlertQuery,
  StockAlert,
  StockAlertType,
} from '@/features/alertas/types/alert.types'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { formatDateTime, formatInteger } from '@/utils/formatters'

type AlertStatusFilter = 'pending' | 'attended' | 'all'
const PAGE_SIZE = 20

export function AlertsPage() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState<StockAlertType | ''>('')
  const [status, setStatus] = useState<AlertStatusFilter>('pending')
  const [page, setPage] = useState(1)
  const [selectedAlertId, setSelectedAlertId] = useState<number | null>(null)
  const [alertToAttend, setAlertToAttend] = useState<StockAlert | null>(null)
  const role = useAuthStore((state) => state.user?.rol)
  const canAttend = role === 'administrador' || role === 'almacen'
  const debouncedSearch = useDebouncedValue(search.trim())
  const query = useMemo<AlertQuery>(
    () => ({
      ...(debouncedSearch ? { buscar: debouncedSearch } : {}),
      ...(type ? { tipoAlerta: type } : {}),
      ...(status === 'pending' ? { atendida: false } : {}),
      ...(status === 'attended' ? { atendida: true } : {}),
      pagina: page,
      limite: PAGE_SIZE,
    }),
    [debouncedSearch, page, status, type],
  )
  const alertsQuery = useAlerts(query)
  const attendMutation = useAttendAlert()
  const alerts = alertsQuery.data?.items ?? []

  const resetPageAnd = (callback: () => void) => {
    setPage(1)
    callback()
  }

  const confirmAttend = () => {
    if (!alertToAttend) return
    attendMutation.mutate(alertToAttend.idAlerta, {
      onSuccess: () => {
        toast.success('Alerta marcada como atendida.')
        setAlertToAttend(null)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Control de stock"
        title="Alertas"
        description="Prioriza productos agotados o por debajo de su existencia mínima."
      />

      <Card className="overflow-hidden">
        <div className="border-default border-b p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <SlidersHorizontal
              aria-hidden="true"
              className="text-brand size-4"
            />
            <h2 className="text-sm font-semibold">Filtros</h2>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <SearchInput
              label="Buscar alertas"
              value={search}
              onChange={(value) => resetPageAnd(() => setSearch(value))}
              placeholder="Producto o mensaje…"
            />
            <Select
              aria-label="Filtrar por tipo de alerta"
              value={type}
              onChange={(event) =>
                resetPageAnd(() =>
                  setType(event.target.value as StockAlertType | ''),
                )
              }
            >
              <option value="">Todos los tipos</option>
              <option value="sin_stock">Sin stock</option>
              <option value="stock_bajo">Stock bajo</option>
            </Select>
            <Select
              aria-label="Filtrar por estado"
              value={status}
              onChange={(event) =>
                resetPageAnd(() =>
                  setStatus(event.target.value as AlertStatusFilter),
                )
              }
            >
              <option value="pending">Pendientes</option>
              <option value="attended">Atendidas</option>
              <option value="all">Todas</option>
            </Select>
          </div>
        </div>

        {alertsQuery.isPending ? (
          <div className="space-y-3 p-5" aria-label="Cargando alertas">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : alertsQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description={alertsQuery.error.message}
              onRetry={() => void alertsQuery.refetch()}
            />
          </div>
        ) : alerts.length === 0 ? (
          <EmptyState
            title={
              status === 'pending'
                ? 'No hay alertas pendientes'
                : 'No se encontraron alertas'
            }
            description={
              status === 'pending'
                ? 'El inventario no tiene alertas pendientes con los filtros seleccionados.'
                : 'Prueba con otros filtros de búsqueda.'
            }
          />
        ) : (
          <>
            <div
              role="region"
              aria-label="Tabla de alertas"
              tabIndex={0}
              className="focus-visible:outline-interactive overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              aria-busy={alertsQuery.isFetching}
            >
              <table className="w-full min-w-[920px] text-left text-sm">
                <thead className="bg-app-secondary text-secondary">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Alerta
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Producto
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-center font-semibold"
                    >
                      Existencias
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Estado
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-right font-semibold"
                    >
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-default divide-y">
                  {alerts.map((alert) => {
                    const isOutOfStock = alert.tipoAlerta === 'sin_stock'
                    const isLowStock = alert.tipoAlerta === 'stock_bajo'
                    const typeLabel = isOutOfStock
                      ? 'Sin stock'
                      : isLowStock
                        ? 'Stock bajo'
                        : 'Sin tipo'
                    return (
                      <tr key={alert.idAlerta} className="hover:bg-app/70">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span
                              className={
                                isOutOfStock
                                  ? 'bg-error-bg text-error flex size-9 items-center justify-center rounded-md'
                                  : isLowStock
                                    ? 'bg-warning-bg text-warning flex size-9 items-center justify-center rounded-md'
                                    : 'bg-app-secondary text-secondary flex size-9 items-center justify-center rounded-md'
                              }
                            >
                              {isOutOfStock ? (
                                <BellRing
                                  aria-hidden="true"
                                  className="size-4"
                                />
                              ) : (
                                <TriangleAlert
                                  aria-hidden="true"
                                  className="size-4"
                                />
                              )}
                            </span>
                            <div>
                              <Badge
                                variant={
                                  isOutOfStock
                                    ? 'error'
                                    : isLowStock
                                      ? 'warning'
                                      : 'neutral'
                                }
                              >
                                {typeLabel}
                              </Badge>
                              <p className="text-secondary mt-1 text-xs">
                                {formatDateTime(alert.fecha)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold">
                            {alert.producto?.nombre ?? 'No disponible'}
                          </p>
                          <p className="text-secondary mt-1 font-mono text-xs">
                            {alert.producto?.codigo ??
                              `ID ${alert.idProducto ?? '—'}`}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-center">
                          <p className="font-semibold tabular-nums">
                            {alert.producto
                              ? formatInteger(alert.producto.stockActual)
                              : '—'}
                          </p>
                          <p className="text-secondary mt-1 text-xs">
                            Mín.{' '}
                            {alert.producto
                              ? formatInteger(alert.producto.stockMinimo)
                              : '—'}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <Badge
                            variant={alert.atendida ? 'neutral' : 'warning'}
                          >
                            {alert.atendida ? 'Atendida' : 'Pendiente'}
                          </Badge>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setSelectedAlertId(alert.idAlerta)}
                              className="text-brand hover:bg-brand-light focus-visible:outline-interactive inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold focus-visible:outline-2"
                            >
                              <Eye aria-hidden="true" className="size-4" />
                              Ver
                            </button>
                            {canAttend && !alert.atendida ? (
                              <Button
                                variant="secondary"
                                className="px-3"
                                onClick={() => setAlertToAttend(alert)}
                              >
                                <CircleCheck
                                  aria-hidden="true"
                                  className="size-4"
                                />
                                Atender
                              </Button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              page={alertsQuery.data?.pagina ?? page}
              totalPages={alertsQuery.data?.totalPaginas ?? 0}
              totalItems={alertsQuery.data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <AlertDetailModal
        idAlert={selectedAlertId}
        onClose={() => setSelectedAlertId(null)}
      />
      <ConfirmDialog
        isOpen={Boolean(alertToAttend)}
        onClose={() => setAlertToAttend(null)}
        onConfirm={confirmAttend}
        isLoading={attendMutation.isPending}
        title="Marcar alerta como atendida"
        description={`La alerta de “${alertToAttend?.producto?.nombre ?? 'este producto'}” dejará de aparecer entre las pendientes.`}
        confirmLabel="Marcar como atendida"
        variant="primary"
      />
    </div>
  )
}
