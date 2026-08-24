import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  createLocation,
  createZone,
  deleteLocation,
  deleteZone,
  getLocations,
  getZones,
  updateLocation,
  updateZone,
} from '@/features/almacen/services/warehouse.service'
import type {
  LocationPayload,
  LocationQuery,
  ZonePayload,
} from '@/features/almacen/types/warehouse.types'
import { productKeys } from '@/features/productos/hooks/useProducts'

export const warehouseKeys = {
  all: ['warehouse'] as const,
  zones: ['warehouse', 'zones'] as const,
  zoneList: (search: string) => ['warehouse', 'zones', 'list', search] as const,
  locations: ['warehouse', 'locations'] as const,
  locationList: (query: LocationQuery) =>
    ['warehouse', 'locations', 'list', query] as const,
}

export function useZones(search = '') {
  return useQuery({
    queryKey: warehouseKeys.zoneList(search),
    queryFn: () => getZones(search),
    staleTime: 60_000,
  })
}

export function useLocations(query: LocationQuery = {}) {
  return useQuery({
    queryKey: warehouseKeys.locationList(query),
    queryFn: () => getLocations(query),
    staleTime: 60_000,
  })
}

function useInvalidateWarehouse() {
  const queryClient = useQueryClient()

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: warehouseKeys.all }),
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
    ])
  }
}

export function useCreateZone() {
  const invalidate = useInvalidateWarehouse()
  return useMutation({ mutationFn: createZone, onSuccess: invalidate })
}

export function useUpdateZone() {
  const invalidate = useInvalidateWarehouse()
  return useMutation({
    mutationFn: ({
      idZone,
      payload,
    }: {
      idZone: number
      payload: ZonePayload
    }) => updateZone(idZone, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteZone() {
  const invalidate = useInvalidateWarehouse()
  return useMutation({ mutationFn: deleteZone, onSuccess: invalidate })
}

export function useCreateLocation() {
  const invalidate = useInvalidateWarehouse()
  return useMutation({ mutationFn: createLocation, onSuccess: invalidate })
}

export function useUpdateLocation() {
  const invalidate = useInvalidateWarehouse()
  return useMutation({
    mutationFn: ({
      idLocation,
      payload,
    }: {
      idLocation: number
      payload: LocationPayload
    }) => updateLocation(idLocation, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteLocation() {
  const invalidate = useInvalidateWarehouse()
  return useMutation({ mutationFn: deleteLocation, onSuccess: invalidate })
}
