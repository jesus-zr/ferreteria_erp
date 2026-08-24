import { ArrowDownToLine, ArrowRight, ArrowUpFromLine } from 'lucide-react'

import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { useMovement } from '@/features/movimientos/hooks/useMovements'
import { formatDateTime, formatInteger } from '@/utils/formatters'

interface MovementDetailModalProps {
  idMovement: number | null
  onClose: () => void
}

export function MovementDetailModal({
  idMovement,
  onClose,
}: MovementDetailModalProps) {
  const movementQuery = useMovement(idMovement)
  const movement = movementQuery.data
  const isEntry = movement?.tipo === 'entrada'

  return (
    <Modal
      isOpen={idMovement !== null}
      onClose={onClose}
      title={
        idMovement ? `Movimiento #${idMovement}` : 'Detalle del movimiento'
      }
      description="Trazabilidad generada automáticamente por una operación confirmada."
    >
      {movementQuery.isPending ? (
        <div className="space-y-4 p-6">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : movementQuery.isError ? (
        <div className="p-6">
          <ErrorState
            description={movementQuery.error.message}
            onRetry={() => void movementQuery.refetch()}
          />
        </div>
      ) : movement ? (
        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={
                  isEntry
                    ? 'bg-success-bg text-success flex size-11 shrink-0 items-center justify-center rounded-lg'
                    : 'bg-info-bg text-info flex size-11 shrink-0 items-center justify-center rounded-lg'
                }
              >
                {isEntry ? (
                  <ArrowDownToLine aria-hidden="true" className="size-5" />
                ) : (
                  <ArrowUpFromLine aria-hidden="true" className="size-5" />
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {movement.producto?.nombre ?? 'Producto no disponible'}
                </p>
                <p className="text-secondary mt-1 font-mono text-xs">
                  {movement.producto?.codigo ??
                    `ID ${movement.idProducto ?? '—'}`}
                </p>
              </div>
            </div>
            <Badge variant={isEntry ? 'success' : 'info'}>
              {isEntry ? 'Entrada' : 'Salida'}
            </Badge>
          </div>

          <div className="border-default bg-app-secondary grid gap-4 rounded-lg border p-4 sm:grid-cols-3">
            <div>
              <p className="text-secondary text-xs">Stock anterior</p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {movement.stockAnterior === null
                  ? '—'
                  : formatInteger(movement.stockAnterior)}
              </p>
            </div>
            <div className="flex items-center gap-4 sm:justify-center">
              <div>
                <p className="text-secondary text-xs">Cantidad</p>
                <p className="mt-1 text-xl font-bold tabular-nums">
                  {isEntry ? '+' : '−'}
                  {formatInteger(movement.cantidad)}
                </p>
              </div>
              <ArrowRight aria-hidden="true" className="text-disabled size-5" />
            </div>
            <div>
              <p className="text-secondary text-xs">Stock resultante</p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {movement.stockNuevo === null
                  ? '—'
                  : formatInteger(movement.stockNuevo)}
              </p>
            </div>
          </div>

          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-secondary text-xs">Fecha y hora</dt>
              <dd className="mt-1 text-sm font-semibold">
                {formatDateTime(movement.fecha)}
              </dd>
            </div>
            <div>
              <dt className="text-secondary text-xs">Usuario</dt>
              <dd className="mt-1 text-sm font-semibold">
                {movement.usuario
                  ? `${movement.usuario.nombres} ${movement.usuario.apellidos ?? ''}`.trim()
                  : 'Usuario no disponible'}
              </dd>
            </div>
          </dl>

          <div>
            <p className="text-secondary text-xs">Observación</p>
            <p className="border-default bg-app mt-2 rounded-md border p-3 text-sm leading-6">
              {movement.observacion ?? 'Sin observación'}
            </p>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
