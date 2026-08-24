import { Boxes, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { SearchInput } from '@/components/ui/SearchInput'
import { ZoneForm } from '@/features/almacen/components/ZoneForm'
import {
  useCreateZone,
  useDeleteZone,
  useUpdateZone,
  useZones,
} from '@/features/almacen/hooks/useWarehouse'
import type {
  WarehouseZone,
  ZonePayload,
} from '@/features/almacen/types/warehouse.types'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'

export function ZonesPage() {
  const [search, setSearch] = useState('')
  const [formState, setFormState] = useState<
    { isOpen: true; zone: WarehouseZone | null } | { isOpen: false }
  >({ isOpen: false })
  const [zoneToDelete, setZoneToDelete] = useState<WarehouseZone | null>(null)
  const role = useAuthStore((state) => state.user?.rol)
  const canManage = role === 'administrador' || role === 'almacen'
  const debouncedSearch = useDebouncedValue(search.trim())
  const zonesQuery = useZones(debouncedSearch)
  const createMutation = useCreateZone()
  const updateMutation = useUpdateZone()
  const deleteMutation = useDeleteZone()

  const closeForm = () => setFormState({ isOpen: false })

  const submitZone = (payload: ZonePayload) => {
    if (!formState.isOpen) return
    const options = {
      onSuccess: () => {
        toast.success(
          formState.zone
            ? 'Zona actualizada correctamente.'
            : 'Zona creada correctamente.',
        )
        closeForm()
      },
      onError: (error: Error) => toast.error(error.message),
    }

    if (formState.zone) {
      updateMutation.mutate({ idZone: formState.zone.idZona, payload }, options)
    } else {
      createMutation.mutate(payload, options)
    }
  }

  const confirmDelete = () => {
    if (!zoneToDelete) return
    deleteMutation.mutate(zoneToDelete.idZona, {
      onSuccess: () => {
        toast.success('Zona eliminada correctamente.')
        setZoneToDelete(null)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  const zones = zonesQuery.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Almacén"
        title="Zonas"
        description="Administra las áreas físicas utilizadas para distribuir el inventario."
        actions={
          canManage ? (
            <Button onClick={() => setFormState({ isOpen: true, zone: null })}>
              <Plus aria-hidden="true" className="size-4" />
              Nueva zona
            </Button>
          ) : undefined
        }
      />

      <Card className="overflow-hidden">
        <div className="border-default border-b p-4 sm:p-5">
          <div className="max-w-md">
            <SearchInput
              label="Buscar zonas"
              value={search}
              onChange={setSearch}
              placeholder="Buscar por nombre…"
            />
          </div>
        </div>
        {zonesQuery.isPending ? (
          <div className="space-y-3 p-5" aria-label="Cargando zonas">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : zonesQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description={zonesQuery.error.message}
              onRetry={() => void zonesQuery.refetch()}
            />
          </div>
        ) : zones.length === 0 ? (
          <EmptyState
            title={search ? 'Sin coincidencias' : 'No hay zonas registradas'}
            description={
              search
                ? 'Prueba con otro término o limpia la búsqueda.'
                : 'Crea una zona antes de registrar ubicaciones físicas.'
            }
          />
        ) : (
          <div
            role="region"
            aria-label="Tabla de zonas"
            tabIndex={0}
            className="focus-visible:outline-interactive overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          >
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-app-secondary text-secondary">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Zona
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Descripción
                  </th>
                  {canManage ? (
                    <th
                      scope="col"
                      className="px-5 py-3 text-right font-semibold"
                    >
                      Acciones
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-default divide-y">
                {zones.map((zone) => (
                  <tr key={zone.idZona} className="hover:bg-app/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3 font-medium">
                        <span className="bg-brand-light text-brand flex size-9 items-center justify-center rounded-md">
                          <Boxes aria-hidden="true" className="size-4" />
                        </span>
                        {zone.nombre}
                      </div>
                    </td>
                    <td className="text-secondary max-w-xl px-5 py-4">
                      {zone.descripcion || 'Sin descripción'}
                    </td>
                    {canManage ? (
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setFormState({ isOpen: true, zone })}
                            className="text-secondary hover:bg-app-secondary hover:text-brand focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2"
                            aria-label={`Editar ${zone.nombre}`}
                          >
                            <Pencil aria-hidden="true" className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setZoneToDelete(zone)}
                            className="text-secondary hover:bg-error-bg hover:text-error focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2"
                            aria-label={`Eliminar ${zone.nombre}`}
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ZoneForm
        isOpen={formState.isOpen}
        zone={formState.isOpen ? formState.zone : null}
        isLoading={createMutation.isPending || updateMutation.isPending}
        onClose={closeForm}
        onSubmit={submitZone}
      />
      <ConfirmDialog
        isOpen={Boolean(zoneToDelete)}
        onClose={() => setZoneToDelete(null)}
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        title="Eliminar zona"
        description={`Se eliminará “${zoneToDelete?.nombre ?? ''}”. La operación será rechazada si tiene ubicaciones asociadas.`}
        confirmLabel="Eliminar zona"
      />
    </div>
  )
}
