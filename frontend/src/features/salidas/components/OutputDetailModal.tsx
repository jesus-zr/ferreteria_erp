import { ArrowUpFromLine } from 'lucide-react'

import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { useOutput } from '@/features/salidas/hooks/useOutputs'
import {
  formatCurrency,
  formatDateTime,
  formatInteger,
} from '@/utils/formatters'

interface OutputDetailModalProps {
  idOutput: number | null
  onClose: () => void
}

export function OutputDetailModal({
  idOutput,
  onClose,
}: OutputDetailModalProps) {
  const outputQuery = useOutput(idOutput)
  const output = outputQuery.data

  return (
    <Modal
      isOpen={idOutput !== null}
      onClose={onClose}
      size="lg"
      title={idOutput ? `Salida #${idOutput}` : 'Detalle de salida'}
      description="Registro inmutable generado por una operación de inventario."
    >
      {outputQuery.isPending ? (
        <div className="space-y-4 p-6">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : outputQuery.isError ? (
        <div className="p-6">
          <ErrorState
            description={outputQuery.error.message}
            onRetry={() => void outputQuery.refetch()}
          />
        </div>
      ) : output ? (
        <div className="p-5 sm:p-6">
          <div className="bg-app-secondary grid gap-4 rounded-lg p-4 sm:grid-cols-2">
            <div>
              <p className="text-secondary text-xs">Fecha</p>
              <p className="mt-1 text-sm font-semibold">
                {formatDateTime(output.fecha)}
              </p>
            </div>
            <div>
              <p className="text-secondary text-xs">Registrado por</p>
              <p className="mt-1 text-sm font-semibold">
                {output.usuario
                  ? `${output.usuario.nombres} ${output.usuario.apellidos ?? ''}`.trim()
                  : 'Usuario no disponible'}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="bg-info-bg text-info flex size-9 items-center justify-center rounded-md">
                <ArrowUpFromLine aria-hidden="true" className="size-4" />
              </span>
              <div>
                <h3 className="font-semibold">Productos entregados</h3>
                <p className="text-secondary text-xs">
                  {output.detalles.length} líneas de detalle
                </p>
              </div>
            </div>
            <Badge variant="info">Salida confirmada</Badge>
          </div>

          <div
            role="region"
            aria-label="Detalle de productos de la salida"
            tabIndex={0}
            className="border-default focus-visible:outline-interactive mt-4 overflow-x-auto rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          >
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-app-secondary text-secondary">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Producto
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-right font-semibold"
                  >
                    Cantidad
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-right font-semibold"
                  >
                    Precio unitario
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 text-right font-semibold"
                  >
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-default divide-y">
                {output.detalles.map((detail) => (
                  <tr key={detail.idDetalle}>
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {detail.producto?.nombre ?? 'Producto no disponible'}
                      </p>
                      <p className="text-secondary mt-1 font-mono text-xs">
                        {detail.producto?.codigo ??
                          `ID ${detail.idProducto ?? '—'}`}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatInteger(detail.cantidad)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {detail.precioUnitario
                        ? formatCurrency(detail.precioUnitario)
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {detail.subtotal ? formatCurrency(detail.subtotal) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-default bg-app-secondary border-t">
                <tr>
                  <th scope="row" colSpan={3} className="px-4 py-3 text-right">
                    Total
                  </th>
                  <td className="px-4 py-3 text-right text-base font-bold tabular-nums">
                    {output.total ? formatCurrency(output.total) : '—'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
