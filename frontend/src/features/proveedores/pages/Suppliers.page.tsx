import { Building2, Mail, Pencil, Phone, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { SupplierForm } from '@/features/proveedores/components/SupplierForm'
import {
  useCreateSupplier,
  useDeleteSupplier,
  useSuppliers,
  useUpdateSupplier,
} from '@/features/proveedores/hooks/useSuppliers'
import type {
  Supplier,
  SupplierPayload,
  SupplierQuery,
} from '@/features/proveedores/types/supplier.types'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'

const PAGE_SIZE = 20

export function SuppliersPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [formState, setFormState] = useState<
    { isOpen: true; supplier: Supplier | null } | { isOpen: false }
  >({ isOpen: false })
  const [supplierToDelete, setSupplierToDelete] = useState<Supplier | null>(
    null,
  )
  const debouncedSearch = useDebouncedValue(search.trim())
  const query = useMemo<SupplierQuery>(
    () => ({
      ...(debouncedSearch ? { buscar: debouncedSearch } : {}),
      pagina: page,
      limite: PAGE_SIZE,
    }),
    [debouncedSearch, page],
  )
  const suppliersQuery = useSuppliers(query)
  const createMutation = useCreateSupplier()
  const updateMutation = useUpdateSupplier()
  const deleteMutation = useDeleteSupplier()

  const closeForm = () => setFormState({ isOpen: false })

  const submitSupplier = (payload: SupplierPayload) => {
    if (!formState.isOpen) return
    const options = {
      onSuccess: () => {
        toast.success(
          formState.supplier
            ? 'Proveedor actualizado correctamente.'
            : 'Proveedor creado correctamente.',
        )
        closeForm()
      },
      onError: (error: Error) => toast.error(error.message),
    }

    if (formState.supplier) {
      updateMutation.mutate(
        { idSupplier: formState.supplier.idProveedor, payload },
        options,
      )
    } else {
      createMutation.mutate(payload, options)
    }
  }

  const confirmDelete = () => {
    if (!supplierToDelete) return
    deleteMutation.mutate(supplierToDelete.idProveedor, {
      onSuccess: () => {
        toast.success('Proveedor eliminado correctamente.')
        setSupplierToDelete(null)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  const suppliers = suppliersQuery.data?.items ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Abastecimiento"
        title="Proveedores"
        description="Gestiona los datos comerciales de quienes abastecen el inventario."
        actions={
          <Button
            onClick={() => setFormState({ isOpen: true, supplier: null })}
          >
            <Plus aria-hidden="true" className="size-4" />
            Nuevo proveedor
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="border-default border-b p-4 sm:p-5">
          <div className="max-w-md">
            <SearchInput
              label="Buscar proveedores"
              value={search}
              onChange={(value) => {
                setPage(1)
                setSearch(value)
              }}
              placeholder="Razón social, RUC o correo…"
            />
          </div>
        </div>
        {suppliersQuery.isPending ? (
          <div className="space-y-3 p-5" aria-label="Cargando proveedores">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : suppliersQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description={suppliersQuery.error.message}
              onRetry={() => void suppliersQuery.refetch()}
            />
          </div>
        ) : suppliers.length === 0 ? (
          <EmptyState
            title={
              search ? 'Sin coincidencias' : 'No hay proveedores registrados'
            }
            description={
              search
                ? 'Prueba con otro término o limpia la búsqueda.'
                : 'Registra el primer proveedor para preparar las entradas de inventario.'
            }
          />
        ) : (
          <>
            <div
              role="region"
              aria-label="Tabla de proveedores"
              tabIndex={0}
              className="focus-visible:outline-interactive overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              aria-busy={suppliersQuery.isFetching}
            >
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-app-secondary text-secondary">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Proveedor
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      RUC
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Contacto
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Dirección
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
                  {suppliers.map((supplier) => (
                    <tr key={supplier.idProveedor} className="hover:bg-app/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="bg-brand-light text-brand flex size-9 shrink-0 items-center justify-center rounded-md">
                            <Building2 aria-hidden="true" className="size-4" />
                          </span>
                          <p className="font-semibold">
                            {supplier.razonSocial}
                          </p>
                        </div>
                      </td>
                      <td className="text-secondary px-5 py-4 font-mono text-xs">
                        {supplier.ruc || 'Sin RUC'}
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-secondary space-y-1.5 text-xs">
                          <p className="flex items-center gap-2">
                            <Mail aria-hidden="true" className="size-3.5" />
                            {supplier.correo || 'Sin correo'}
                          </p>
                          <p className="flex items-center gap-2">
                            <Phone aria-hidden="true" className="size-3.5" />
                            {supplier.telefono || 'Sin teléfono'}
                          </p>
                        </div>
                      </td>
                      <td className="text-secondary max-w-60 px-5 py-4">
                        {supplier.direccion || 'Sin dirección'}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setFormState({ isOpen: true, supplier })
                            }
                            className="text-secondary hover:bg-app-secondary hover:text-brand focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2"
                            aria-label={`Editar ${supplier.razonSocial}`}
                          >
                            <Pencil aria-hidden="true" className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSupplierToDelete(supplier)}
                            className="text-secondary hover:bg-error-bg hover:text-error focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2"
                            aria-label={`Eliminar ${supplier.razonSocial}`}
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={suppliersQuery.data?.pagina ?? page}
              totalPages={suppliersQuery.data?.totalPaginas ?? 0}
              totalItems={suppliersQuery.data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <SupplierForm
        isOpen={formState.isOpen}
        supplier={formState.isOpen ? formState.supplier : null}
        isLoading={createMutation.isPending || updateMutation.isPending}
        onClose={closeForm}
        onSubmit={submitSupplier}
      />
      <ConfirmDialog
        isOpen={Boolean(supplierToDelete)}
        onClose={() => setSupplierToDelete(null)}
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        title="Eliminar proveedor"
        description={`Se eliminará “${supplierToDelete?.razonSocial ?? ''}”. La operación será rechazada si tiene entradas asociadas.`}
        confirmLabel="Eliminar proveedor"
      />
    </div>
  )
}
