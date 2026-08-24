import type {
  OperationProduct,
  OperationUser,
} from '@/features/operaciones/types/operation.types'
import type { PaginatedResponse } from '@/types/api.types'

export interface OutputSummary {
  idSalida: number
  fecha: string
  idUsuario: number | null
  total: string | null
  usuario: OperationUser | null
}

export interface OutputDetailLine {
  idDetalle: number
  idSalida: number | null
  idProducto: number | null
  cantidad: number
  precioUnitario: string | null
  subtotal: string | null
  producto: OperationProduct | null
}

export interface OutputDetail extends OutputSummary {
  detalles: OutputDetailLine[]
}

export type OutputList = PaginatedResponse<OutputSummary>

export interface OutputQuery {
  desde?: string
  hasta?: string
  pagina: number
  limite: number
}

export interface CreateOutputPayload {
  detalles: Array<{
    idProducto: number
    cantidad: number
  }>
}
