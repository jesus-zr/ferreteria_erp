import { ArrowDownToLine, Eye, Plus, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { Select } from '@/components/ui/Select'
import { EntryDetailModal } from '@/features/entradas/components/EntryDetailModal'
import { EntryForm } from '@/features/entradas/components/EntryForm'
import {
  useCreateEntry,
  useEntries,
} from '@/features/entradas/hooks/useEntries'
import type {
  CreateEntryPayload,
  EntryQuery,
} from '@/features/entradas/types/entry.types'
import { useSuppliers } from '@/features/proveedores/hooks/useSuppliers'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { formatCurrency, formatDateTime } from '@/utils/formatters'

const PAGE_SIZE = 20

export function EntriesPage() {
  const [invoice, setInvoice] = useState('')
  const [supplierId, setSupplierId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedEntryId, setSelectedEntryId] = useState<number | null>(null)
  const debouncedInvoice = useDebouncedValue(invoice.trim())
  const query = useMemo<EntryQuery>(
    () => ({
      ...(debouncedInvoice ? { numeroFactura: debouncedInvoice } : {}),
      ...(supplierId ? { idProveedor: Number(supplierId) } : {}),
      ...(from ? { desde: from } : {}),
      ...(to ? { hasta: to } : {}),
      pagina: page,
      limite: PAGE_SIZE,
    }),
    [debouncedInvoice, from, page, supplierId, to],
  )
  const suppliersQueryParams = useMemo(() => ({ pagina: 1, limite: 100 }), [])
  const entriesQuery = useEntries(query)
  const suppliersQuery = useSuppliers(suppliersQueryParams)
  const createMutation = useCreateEntry()
  const entries = entriesQuery.data?.items ?? []
  const suppliers = suppliersQuery.data?.items ?? []

  const createEntry = (payload: CreateEntryPayload) => {
    createMutation.mutate(payload, {
      onSuccess: (entry) => {
        toast.success(`Entrada #${entry.idEntrada} registrada correctamente.`)
        setIsFormOpen(false)
        setSelectedEntryId(entry.idEntrada)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  const resetPageAnd = (callback: () => void) => {
    setPage(1)
    callback()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operaciones"
        title="Entradas"
        description="Consulta y registra el abastecimiento que incrementa las existencias."
        actions={
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus aria-hidden="true" className="size-4" />
            Registrar entrada
          </Button>
        }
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
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <SearchInput
              label="Buscar por número de factura"
              value={invoice}
              onChange={(value) => resetPageAnd(() => setInvoice(value))}
              placeholder="Número de factura…"
            />
            <Select
              aria-label="Filtrar por proveedor"
              value={supplierId}
              onChange={(event) =>
                resetPageAnd(() => setSupplierId(event.target.value))
              }
            >
              <option value="">Todos los proveedores</option>
              {suppliers.map((supplier) => (
                <option key={supplier.idProveedor} value={supplier.idProveedor}>
                  {supplier.razonSocial}
                </option>
              ))}
            </Select>
            <Input
              type="date"
              aria-label="Fecha desde"
              value={from}
              max={to || undefined}
              onChange={(event) =>
                resetPageAnd(() => setFrom(event.target.value))
              }
            />
            <Input
              type="date"
              aria-label="Fecha hasta"
              value={to}
              min={from || undefined}
              onChange={(event) =>
                resetPageAnd(() => setTo(event.target.value))
              }
            />
          </div>
        </div>

        {entriesQuery.isPending ? (
          <div className="space-y-3 p-5" aria-label="Cargando entradas">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : entriesQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description={entriesQuery.error.message}
              onRetry={() => void entriesQuery.refetch()}
            />
          </div>
        ) : entries.length === 0 ? (
          <EmptyState
            title="No se encontraron entradas"
            description="No hay operaciones que coincidan con los filtros seleccionados."
          />
        ) : (
          <>
            <div
              role="region"
              aria-label="Tabla de entradas"
              tabIndex={0}
              className="focus-visible:outline-interactive overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              aria-busy={entriesQuery.isFetching}
            >
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-app-secondary text-secondary">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Entrada
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Proveedor
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Factura
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Registrado por
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-right font-semibold"
                    >
                      Total
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-right font-semibold"
                    >
                      Detalle
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-default divide-y">
                  {entries.map((entry) => (
                    <tr key={entry.idEntrada} className="hover:bg-app/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="bg-success-bg text-success flex size-9 items-center justify-center rounded-md">
                            <ArrowDownToLine
                              aria-hidden="true"
                              className="size-4"
                            />
                          </span>
                          <div>
                            <p className="font-semibold">#{entry.idEntrada}</p>
                            <p className="text-secondary mt-1 text-xs">
                              {formatDateTime(entry.fecha)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="text-secondary px-5 py-4">
                        {entry.proveedor?.razonSocial ?? 'Sin proveedor'}
                      </td>
                      <td className="px-5 py-4">
                        {entry.numeroFactura ? (
                          <Badge variant="info">{entry.numeroFactura}</Badge>
                        ) : (
                          <span className="text-secondary">Sin factura</span>
                        )}
                      </td>
                      <td className="text-secondary px-5 py-4">
                        {entry.usuario
                          ? `${entry.usuario.nombres} ${entry.usuario.apellidos ?? ''}`.trim()
                          : 'No disponible'}
                      </td>
                      <td className="px-5 py-4 text-right font-semibold tabular-nums">
                        {entry.total ? formatCurrency(entry.total) : '—'}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedEntryId(entry.idEntrada)}
                          className="text-brand hover:bg-brand-light focus-visible:outline-interactive inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold focus-visible:outline-2"
                        >
                          <Eye aria-hidden="true" className="size-4" />
                          Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={entriesQuery.data?.pagina ?? page}
              totalPages={entriesQuery.data?.totalPaginas ?? 0}
              totalItems={entriesQuery.data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <EntryForm
        isOpen={isFormOpen}
        isLoading={createMutation.isPending}
        suppliers={suppliers}
        onClose={() => setIsFormOpen(false)}
        onSubmit={createEntry}
      />
      <EntryDetailModal
        idEntry={selectedEntryId}
        onClose={() => setSelectedEntryId(null)}
      />
    </div>
  )
}
