import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { SearchInput } from '@/components/ui/SearchInput'
import { Select } from '@/components/ui/Select'
import { LocationForm } from '@/features/almacen/components/LocationForm'
import {
  useCreateLocation,
  useDeleteLocation,
  useLocations,
  useUpdateLocation,
  useZones,
} from '@/features/almacen/hooks/useWarehouse'
import type {
  LocationPayload,
  LocationQuery,
  WarehouseLocation,
} from '@/features/almacen/types/warehouse.types'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'

export function LocationsPage() {
  const [search, setSearch] = useState('')
  const [zoneId, setZoneId] = useState('')
  const [formState, setFormState] = useState<
    { isOpen: true; location: WarehouseLocation | null } | { isOpen: false }
  >({ isOpen: false })
  const [locationToDelete, setLocationToDelete] =
    useState<WarehouseLocation | null>(null)
  const role = useAuthStore((state) => state.user?.rol)
  const canManage = role === 'administrador' || role === 'almacen'
  const debouncedSearch = useDebouncedValue(search.trim())
  const query = useMemo<LocationQuery>(
    () => ({
      ...(debouncedSearch ? { buscar: debouncedSearch } : {}),
      ...(zoneId ? { idZona: Number(zoneId) } : {}),
    }),
    [debouncedSearch, zoneId],
  )
  const locationsQuery = useLocations(query)
  const zonesQuery = useZones()
  const createMutation = useCreateLocation()
  const updateMutation = useUpdateLocation()
  const deleteMutation = useDeleteLocation()

  const closeForm = () => setFormState({ isOpen: false })

  const submitLocation = (payload: LocationPayload) => {
    if (!formState.isOpen) return
    const options = {
      onSuccess: () => {
        toast.success(
          formState.location
            ? 'Ubicación actualizada correctamente.'
            : 'Ubicación creada correctamente.',
        )
        closeForm()
      },
      onError: (error: Error) => toast.error(error.message),
    }

    if (formState.location) {
      updateMutation.mutate(
        { idLocation: formState.location.idUbicacion, payload },
        options,
      )
    } else {
      createMutation.mutate(payload, options)
    }
  }

  const confirmDelete = () => {
    if (!locationToDelete) return
    deleteMutation.mutate(locationToDelete.idUbicacion, {
      onSuccess: () => {
        toast.success('Ubicación eliminada correctamente.')
        setLocationToDelete(null)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  const locations = locationsQuery.data ?? []
  const zones = zonesQuery.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Almacén"
        title="Ubicaciones"
        description="Define posiciones concretas por zona para localizar rápidamente cada producto."
        actions={
          canManage ? (
            <Button
              onClick={() => setFormState({ isOpen: true, location: null })}
              disabled={zonesQuery.isPending || zones.length === 0}
              title={
                zones.length === 0 ? 'Primero registra una zona' : undefined
              }
            >
              <Plus aria-hidden="true" className="size-4" />
              Nueva ubicación
            </Button>
          ) : undefined
        }
      />

      <Card className="overflow-hidden">
        <div className="border-default grid gap-3 border-b p-4 sm:p-5 md:grid-cols-2">
          <SearchInput
            label="Buscar ubicaciones"
            value={search}
            onChange={setSearch}
            placeholder="Zona, estante o nivel…"
          />
          <Select
            aria-label="Filtrar por zona"
            value={zoneId}
            onChange={(event) => setZoneId(event.target.value)}
          >
            <option value="">Todas las zonas</option>
            {zones.map((zone) => (
              <option key={zone.idZona} value={zone.idZona}>
                {zone.nombre}
              </option>
            ))}
          </Select>
        </div>
        {locationsQuery.isPending ? (
          <div className="space-y-3 p-5" aria-label="Cargando ubicaciones">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : locationsQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description={locationsQuery.error.message}
              onRetry={() => void locationsQuery.refetch()}
            />
          </div>
        ) : locations.length === 0 ? (
          <EmptyState
            title="No se encontraron ubicaciones"
            description={
              zones.length === 0
                ? 'Primero registra una zona para poder crear ubicaciones.'
                : 'No hay registros que coincidan con los filtros seleccionados.'
            }
          />
        ) : (
          <div
            role="region"
            aria-label="Tabla de ubicaciones"
            tabIndex={0}
            className="focus-visible:outline-interactive overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          >
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-app-secondary text-secondary">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Zona
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Estante
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Nivel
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
                {locations.map((location) => (
                  <tr key={location.idUbicacion} className="hover:bg-app/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3 font-medium">
                        <span className="bg-info-bg text-info flex size-9 items-center justify-center rounded-md">
                          <MapPin aria-hidden="true" className="size-4" />
                        </span>
                        {location.zona?.nombre ?? 'Sin zona'}
                      </div>
                    </td>
                    <td className="text-secondary px-5 py-4">
                      {location.estante || 'Sin especificar'}
                    </td>
                    <td className="text-secondary px-5 py-4">
                      {location.nivel || 'Sin especificar'}
                    </td>
                    {canManage ? (
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setFormState({ isOpen: true, location })
                            }
                            className="text-secondary hover:bg-app-secondary hover:text-brand focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2"
                            aria-label="Editar ubicación"
                          >
                            <Pencil aria-hidden="true" className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setLocationToDelete(location)}
                            className="text-secondary hover:bg-error-bg hover:text-error focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2"
                            aria-label="Eliminar ubicación"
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

      <LocationForm
        isOpen={formState.isOpen}
        location={formState.isOpen ? formState.location : null}
        zones={zones}
        isLoading={createMutation.isPending || updateMutation.isPending}
        onClose={closeForm}
        onSubmit={submitLocation}
      />
      <ConfirmDialog
        isOpen={Boolean(locationToDelete)}
        onClose={() => setLocationToDelete(null)}
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        title="Eliminar ubicación"
        description="La ubicación será eliminada permanentemente. La operación será rechazada si tiene productos asociados."
        confirmLabel="Eliminar ubicación"
      />
    </div>
  )
}
