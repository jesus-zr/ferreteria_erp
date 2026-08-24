import type {
  OperationProduct,
  OperationUser,
} from '@/features/operaciones/types/operation.types'
import type { Supplier } from '@/features/proveedores/types/supplier.types'
import type { PaginatedResponse } from '@/types/api.types'

export interface EntrySummary {
  idEntrada: number
  idProveedor: number | null
  numeroFactura: string | null
  fecha: string
  idUsuario: number | null
  total: string | null
  proveedor: Supplier | null
  usuario: OperationUser | null
}

export interface EntryDetailLine {
  idDetalle: number
  idEntrada: number | null
  idProducto: number | null
  cantidad: number
  precioUnitario: string | null
  subtotal: string | null
  producto: OperationProduct | null
}

export interface EntryDetail extends EntrySummary {
  detalles: EntryDetailLine[]
}

export type EntryList = PaginatedResponse<EntrySummary>

export interface EntryQuery {
  idProveedor?: number
  numeroFactura?: string
  desde?: string
  hasta?: string
  pagina: number
  limite: number
}

export interface CreateEntryPayload {
  idProveedor: number | null
  numeroFactura: string | null
  detalles: Array<{
    idProducto: number
    cantidad: number
    precioUnitario: number
  }>
}
