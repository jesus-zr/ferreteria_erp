import { ArrowDownToLine } from 'lucide-react'

import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { useEntry } from '@/features/entradas/hooks/useEntries'
import {
  formatCurrency,
  formatDateTime,
  formatInteger,
} from '@/utils/formatters'

interface EntryDetailModalProps {
  idEntry: number | null
  onClose: () => void
}

export function EntryDetailModal({ idEntry, onClose }: EntryDetailModalProps) {
  const entryQuery = useEntry(idEntry)
  const entry = entryQuery.data

  return (
    <Modal
      isOpen={idEntry !== null}
      onClose={onClose}
      size="lg"
      title={idEntry ? `Entrada #${idEntry}` : 'Detalle de entrada'}
      description="Registro inmutable generado por una operación de inventario."
    >
      {entryQuery.isPending ? (
        <div className="space-y-4 p-6">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : entryQuery.isError ? (
        <div className="p-6">
          <ErrorState
            description={entryQuery.error.message}
            onRetry={() => void entryQuery.refetch()}
          />
        </div>
      ) : entry ? (
        <div className="p-5 sm:p-6">
          <div className="bg-app-secondary grid gap-4 rounded-lg p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-secondary text-xs">Fecha</p>
              <p className="mt-1 text-sm font-semibold">
                {formatDateTime(entry.fecha)}
              </p>
            </div>
            <div>
              <p className="text-secondary text-xs">Proveedor</p>
              <p className="mt-1 text-sm font-semibold">
                {entry.proveedor?.razonSocial ?? 'Sin proveedor'}
              </p>
            </div>
            <div>
              <p className="text-secondary text-xs">Factura</p>
              <p className="mt-1 text-sm font-semibold">
                {entry.numeroFactura ?? 'Sin factura'}
              </p>
            </div>
            <div>
              <p className="text-secondary text-xs">Registrado por</p>
              <p className="mt-1 text-sm font-semibold">
                {entry.usuario
                  ? `${entry.usuario.nombres} ${entry.usuario.apellidos ?? ''}`.trim()
                  : 'Usuario no disponible'}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="bg-success-bg text-success flex size-9 items-center justify-center rounded-md">
                <ArrowDownToLine aria-hidden="true" className="size-4" />
              </span>
              <div>
                <h3 className="font-semibold">Productos recibidos</h3>
                <p className="text-secondary text-xs">
                  {entry.detalles.length} líneas de detalle
                </p>
              </div>
            </div>
            <Badge variant="success">Entrada confirmada</Badge>
          </div>

          <div
            role="region"
            aria-label="Detalle de productos de la entrada"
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
                {entry.detalles.map((detail) => (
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
                    {entry.total ? formatCurrency(entry.total) : '—'}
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
