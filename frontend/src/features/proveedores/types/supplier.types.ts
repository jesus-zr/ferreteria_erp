import type { PaginatedResponse } from '@/types/api.types'

export interface Supplier {
  idProveedor: number
  razonSocial: string
  ruc: string | null
  telefono: string | null
  direccion: string | null
  correo: string | null
}

export type SupplierList = PaginatedResponse<Supplier>

export interface SupplierQuery {
  buscar?: string
  pagina: number
  limite: number
}

export interface SupplierPayload {
  razonSocial: string
  ruc: string | null
  telefono: string | null
  direccion: string | null
  correo: string | null
}
