import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Eye,
  SlidersHorizontal,
} from 'lucide-react'
import { useMemo, useState } from 'react'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { Select } from '@/components/ui/Select'
import { MovementDetailModal } from '@/features/movimientos/components/MovementDetailModal'
import { useMovements } from '@/features/movimientos/hooks/useMovements'
import type {
  MovementQuery,
  MovementType,
} from '@/features/movimientos/types/movement.types'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { formatDateTime, formatInteger } from '@/utils/formatters'

const PAGE_SIZE = 20

export function MovementsPage() {
  const [search, setSearch] = useState('')
  const [type, setType] = useState<MovementType | ''>('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [selectedMovementId, setSelectedMovementId] = useState<number | null>(
    null,
  )
  const debouncedSearch = useDebouncedValue(search.trim())
  const query = useMemo<MovementQuery>(
    () => ({
      ...(debouncedSearch ? { buscar: debouncedSearch } : {}),
      ...(type ? { tipo: type } : {}),
      ...(from ? { desde: from } : {}),
      ...(to ? { hasta: to } : {}),
      pagina: page,
      limite: PAGE_SIZE,
    }),
    [debouncedSearch, from, page, to, type],
  )
  const movementsQuery = useMovements(query)
  const movements = movementsQuery.data?.items ?? []

  const resetPageAnd = (callback: () => void) => {
    setPage(1)
    callback()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Trazabilidad"
        title="Movimientos"
        description="Historial automático y de solo lectura de todos los cambios de stock."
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
              label="Buscar movimientos"
              value={search}
              onChange={(value) => resetPageAnd(() => setSearch(value))}
              placeholder="Producto u observación…"
            />
            <Select
              aria-label="Filtrar por tipo"
              value={type}
              onChange={(event) =>
                resetPageAnd(() =>
                  setType(event.target.value as MovementType | ''),
                )
              }
            >
              <option value="">Todos los tipos</option>
              <option value="entrada">Entradas</option>
              <option value="salida">Salidas</option>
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

        {movementsQuery.isPending ? (
          <div className="space-y-3 p-5" aria-label="Cargando movimientos">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : movementsQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description={movementsQuery.error.message}
              onRetry={() => void movementsQuery.refetch()}
            />
          </div>
        ) : movements.length === 0 ? (
          <EmptyState
            title="No se encontraron movimientos"
            description="No hay registros que coincidan con los filtros seleccionados."
          />
        ) : (
          <>
            <div
              role="region"
              aria-label="Tabla de movimientos"
              tabIndex={0}
              className="focus-visible:outline-interactive overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              aria-busy={movementsQuery.isFetching}
            >
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="bg-app-secondary text-secondary">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Movimiento
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Producto
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-right font-semibold"
                    >
                      Cantidad
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-center font-semibold"
                    >
                      Cambio de stock
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Usuario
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
                  {movements.map((movement) => {
                    const isEntry = movement.tipo === 'entrada'
                    return (
                      <tr
                        key={movement.idMovimiento}
                        className="hover:bg-app/70"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span
                              className={
                                isEntry
                                  ? 'bg-success-bg text-success flex size-9 items-center justify-center rounded-md'
                                  : 'bg-info-bg text-info flex size-9 items-center justify-center rounded-md'
                              }
                            >
                              {isEntry ? (
                                <ArrowDownToLine
                                  aria-hidden="true"
                                  className="size-4"
                                />
                              ) : (
                                <ArrowUpFromLine
                                  aria-hidden="true"
                                  className="size-4"
                                />
                              )}
                            </span>
                            <div>
                              <Badge variant={isEntry ? 'success' : 'info'}>
                                {isEntry ? 'Entrada' : 'Salida'}
                              </Badge>
                              <p className="text-secondary mt-1 text-xs">
                                {formatDateTime(movement.fecha)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold">
                            {movement.producto?.nombre ?? 'No disponible'}
                          </p>
                          <p className="text-secondary mt-1 font-mono text-xs">
                            {movement.producto?.codigo ??
                              `ID ${movement.idProducto ?? '—'}`}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-right font-semibold tabular-nums">
                          {isEntry ? '+' : '−'}
                          {formatInteger(movement.cantidad)}
                        </td>
                        <td className="px-5 py-4 text-center tabular-nums">
                          <span className="text-secondary">
                            {movement.stockAnterior === null
                              ? '—'
                              : formatInteger(movement.stockAnterior)}
                          </span>
                          <span className="text-disabled px-2">→</span>
                          <span className="font-semibold">
                            {movement.stockNuevo === null
                              ? '—'
                              : formatInteger(movement.stockNuevo)}
                          </span>
                        </td>
                        <td className="text-secondary px-5 py-4">
                          {movement.usuario
                            ? `${movement.usuario.nombres} ${movement.usuario.apellidos ?? ''}`.trim()
                            : 'No disponible'}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedMovementId(movement.idMovimiento)
                            }
                            className="text-brand hover:bg-brand-light focus-visible:outline-interactive inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold focus-visible:outline-2"
                          >
                            <Eye aria-hidden="true" className="size-4" />
                            Ver
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              page={movementsQuery.data?.pagina ?? page}
              totalPages={movementsQuery.data?.totalPaginas ?? 0}
              totalItems={movementsQuery.data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <MovementDetailModal
        idMovement={selectedMovementId}
        onClose={() => setSelectedMovementId(null)}
      />
    </div>
  )
}
