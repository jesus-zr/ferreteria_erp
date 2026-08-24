import { BellRing, CircleCheck, TriangleAlert } from 'lucide-react'

import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { useAlert } from '@/features/alertas/hooks/useAlerts'
import { formatDateTime, formatInteger } from '@/utils/formatters'

interface AlertDetailModalProps {
  idAlert: number | null
  onClose: () => void
}

export function AlertDetailModal({ idAlert, onClose }: AlertDetailModalProps) {
  const alertQuery = useAlert(idAlert)
  const alert = alertQuery.data
  const isOutOfStock = alert?.tipoAlerta === 'sin_stock'
  const alertTypeLabel = isOutOfStock
    ? 'Sin stock'
    : alert?.tipoAlerta === 'stock_bajo'
      ? 'Stock bajo'
      : 'Tipo no disponible'

  return (
    <Modal
      isOpen={idAlert !== null}
      onClose={onClose}
      title={idAlert ? `Alerta #${idAlert}` : 'Detalle de alerta'}
      description="Información generada automáticamente a partir del stock del producto."
    >
      {alertQuery.isPending ? (
        <div className="space-y-4 p-6">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : alertQuery.isError ? (
        <div className="p-6">
          <ErrorState
            description={alertQuery.error.message}
            onRetry={() => void alertQuery.refetch()}
          />
        </div>
      ) : alert ? (
        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={
                  isOutOfStock
                    ? 'bg-error-bg text-error flex size-11 shrink-0 items-center justify-center rounded-lg'
                    : 'bg-warning-bg text-warning flex size-11 shrink-0 items-center justify-center rounded-lg'
                }
              >
                {isOutOfStock ? (
                  <BellRing aria-hidden="true" className="size-5" />
                ) : (
                  <TriangleAlert aria-hidden="true" className="size-5" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {alert.producto?.nombre ?? 'Producto no disponible'}
                </p>
                <p className="text-secondary mt-1 font-mono text-xs">
                  {alert.producto?.codigo ?? `ID ${alert.idProducto ?? '—'}`}
                </p>
              </div>
            </div>
            <Badge variant={alert.atendida ? 'neutral' : 'warning'}>
              {alert.atendida ? 'Atendida' : 'Pendiente'}
            </Badge>
          </div>

          <div className="border-default bg-app-secondary grid gap-4 rounded-lg border p-4 sm:grid-cols-3">
            <div>
              <p className="text-secondary text-xs">Tipo</p>
              <p className="mt-1 font-semibold">{alertTypeLabel}</p>
            </div>
            <div>
              <p className="text-secondary text-xs">Stock actual</p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {alert.producto
                  ? formatInteger(alert.producto.stockActual)
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-secondary text-xs">Stock mínimo</p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {alert.producto
                  ? formatInteger(alert.producto.stockMinimo)
                  : '—'}
              </p>
            </div>
          </div>

          <div>
            <p className="text-secondary text-xs">Mensaje</p>
            <p className="border-default bg-app mt-2 rounded-md border p-3 text-sm leading-6">
              {alert.mensaje ?? 'Sin mensaje'}
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm">
            {alert.atendida ? (
              <CircleCheck aria-hidden="true" className="text-success size-4" />
            ) : (
              <TriangleAlert
                aria-hidden="true"
                className="text-warning size-4"
              />
            )}
            <span className="text-secondary">
              Generada el {formatDateTime(alert.fecha)}
            </span>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
