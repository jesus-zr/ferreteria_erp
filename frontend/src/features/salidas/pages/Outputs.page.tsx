import { ArrowUpFromLine, Eye, Plus, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { OutputDetailModal } from '@/features/salidas/components/OutputDetailModal'
import { OutputForm } from '@/features/salidas/components/OutputForm'
import {
  useCreateOutput,
  useOutputs,
} from '@/features/salidas/hooks/useOutputs'
import type {
  CreateOutputPayload,
  OutputQuery,
} from '@/features/salidas/types/output.types'
import { formatCurrency, formatDateTime } from '@/utils/formatters'

const PAGE_SIZE = 20

export function OutputsPage() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedOutputId, setSelectedOutputId] = useState<number | null>(null)
  const role = useAuthStore((state) => state.user?.rol)
  const canCreate = role === 'administrador' || role === 'ventas'
  const query = useMemo<OutputQuery>(
    () => ({
      ...(from ? { desde: from } : {}),
      ...(to ? { hasta: to } : {}),
      pagina: page,
      limite: PAGE_SIZE,
    }),
    [from, page, to],
  )
  const outputsQuery = useOutputs(query)
  const createMutation = useCreateOutput()
  const outputs = outputsQuery.data?.items ?? []

  const createOutput = (payload: CreateOutputPayload) => {
    createMutation.mutate(payload, {
      onSuccess: (output) => {
        toast.success(`Salida #${output.idSalida} registrada correctamente.`)
        setIsFormOpen(false)
        setSelectedOutputId(output.idSalida)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operaciones"
        title="Salidas"
        description="Consulta las entregas registradas y su impacto en las existencias."
        actions={
          canCreate ? (
            <Button onClick={() => setIsFormOpen(true)}>
              <Plus aria-hidden="true" className="size-4" />
              Registrar salida
            </Button>
          ) : undefined
        }
      />

      <Card className="overflow-hidden">
        <div className="border-default border-b p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <SlidersHorizontal
              aria-hidden="true"
              className="text-brand size-4"
            />
            <h2 className="text-sm font-semibold">Rango de fechas</h2>
          </div>
          <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
            <Input
              type="date"
              aria-label="Fecha desde"
              value={from}
              max={to || undefined}
              onChange={(event) => {
                setPage(1)
                setFrom(event.target.value)
              }}
            />
            <Input
              type="date"
              aria-label="Fecha hasta"
              value={to}
              min={from || undefined}
              onChange={(event) => {
                setPage(1)
                setTo(event.target.value)
              }}
            />
          </div>
        </div>

        {outputsQuery.isPending ? (
          <div className="space-y-3 p-5" aria-label="Cargando salidas">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : outputsQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description={outputsQuery.error.message}
              onRetry={() => void outputsQuery.refetch()}
            />
          </div>
        ) : outputs.length === 0 ? (
          <EmptyState
            title="No se encontraron salidas"
            description="No hay operaciones que coincidan con el rango seleccionado."
          />
        ) : (
          <>
            <div
              role="region"
              aria-label="Tabla de salidas"
              tabIndex={0}
              className="focus-visible:outline-interactive overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              aria-busy={outputsQuery.isFetching}
            >
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-app-secondary text-secondary">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Salida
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
                  {outputs.map((output) => (
                    <tr key={output.idSalida} className="hover:bg-app/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="bg-info-bg text-info flex size-9 items-center justify-center rounded-md">
                            <ArrowUpFromLine
                              aria-hidden="true"
                              className="size-4"
                            />
                          </span>
                          <div>
                            <p className="font-semibold">#{output.idSalida}</p>
                            <p className="text-secondary mt-1 text-xs">
                              {formatDateTime(output.fecha)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="text-secondary px-5 py-4">
                        {output.usuario
                          ? `${output.usuario.nombres} ${output.usuario.apellidos ?? ''}`.trim()
                          : 'No disponible'}
                      </td>
                      <td className="px-5 py-4 text-right font-semibold tabular-nums">
                        {output.total ? formatCurrency(output.total) : '—'}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOutputId(output.idSalida)}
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
              page={outputsQuery.data?.pagina ?? page}
              totalPages={outputsQuery.data?.totalPaginas ?? 0}
              totalItems={outputsQuery.data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <OutputForm
        isOpen={isFormOpen}
        isLoading={createMutation.isPending}
        onClose={() => setIsFormOpen(false)}
        onSubmit={createOutput}
      />
      <OutputDetailModal
        idOutput={selectedOutputId}
        onClose={() => setSelectedOutputId(null)}
      />
    </div>
  )
}
