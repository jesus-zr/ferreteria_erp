import {
  supplierListSchema,
  supplierSchema,
} from '@/features/proveedores/schemas/supplier.schema'
import type {
  Supplier,
  SupplierList,
  SupplierPayload,
  SupplierQuery,
} from '@/features/proveedores/types/supplier.types'
import { api } from '@/services/api'

export async function getSuppliers(
  query: SupplierQuery,
): Promise<SupplierList> {
  const response = await api.get<unknown>('/proveedores', { params: query })
  return supplierListSchema.parse(response.data)
}

export async function createSupplier(
  payload: SupplierPayload,
): Promise<Supplier> {
  const response = await api.post<unknown>('/proveedores', payload)
  return supplierSchema.parse(response.data)
}

export async function updateSupplier(
  idSupplier: number,
  payload: SupplierPayload,
): Promise<Supplier> {
  const response = await api.patch<unknown>(
    `/proveedores/${idSupplier}`,
    payload,
  )
  return supplierSchema.parse(response.data)
}

export async function deleteSupplier(idSupplier: number): Promise<void> {
  await api.delete(`/proveedores/${idSupplier}`)
}
