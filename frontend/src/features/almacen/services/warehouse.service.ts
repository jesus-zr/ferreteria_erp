import {
  warehouseLocationSchema,
  warehouseLocationsSchema,
  warehouseZoneSchema,
  warehouseZonesSchema,
} from '@/features/almacen/schemas/warehouse.schema'
import type {
  LocationPayload,
  LocationQuery,
  WarehouseLocation,
  WarehouseZone,
  ZonePayload,
} from '@/features/almacen/types/warehouse.types'
import { api } from '@/services/api'

export async function getZones(search = ''): Promise<WarehouseZone[]> {
  const response = await api.get<unknown>('/zonas-almacen', {
    params: search ? { buscar: search } : undefined,
  })
  return warehouseZonesSchema.parse(response.data)
}

export async function createZone(payload: ZonePayload): Promise<WarehouseZone> {
  const response = await api.post<unknown>('/zonas-almacen', payload)
  return warehouseZoneSchema.parse(response.data)
}

export async function updateZone(
  idZone: number,
  payload: ZonePayload,
): Promise<WarehouseZone> {
  const response = await api.patch<unknown>(`/zonas-almacen/${idZone}`, payload)
  return warehouseZoneSchema.parse(response.data)
}

export async function deleteZone(idZone: number): Promise<void> {
  await api.delete(`/zonas-almacen/${idZone}`)
}

export async function getLocations(
  query: LocationQuery = {},
): Promise<WarehouseLocation[]> {
  const response = await api.get<unknown>('/ubicaciones', { params: query })
  return warehouseLocationsSchema.parse(response.data)
}

export async function createLocation(
  payload: LocationPayload,
): Promise<WarehouseLocation> {
  const response = await api.post<unknown>('/ubicaciones', payload)
  return warehouseLocationSchema.parse(response.data)
}

export async function updateLocation(
  idLocation: number,
  payload: LocationPayload,
): Promise<WarehouseLocation> {
  const response = await api.patch<unknown>(
    `/ubicaciones/${idLocation}`,
    payload,
  )
  return warehouseLocationSchema.parse(response.data)
}

export async function deleteLocation(idLocation: number): Promise<void> {
  await api.delete(`/ubicaciones/${idLocation}`)
}
