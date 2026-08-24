import type {
  OperationProduct,
  OperationUser,
} from '@/features/operaciones/types/operation.types'
import type { PaginatedResponse } from '@/types/api.types'

export type MovementType = 'entrada' | 'salida'

export interface InventoryMovement {
  idMovimiento: number
  idProducto: number | null
  tipo: MovementType
  cantidad: number
  stockAnterior: number | null
  stockNuevo: number | null
  fecha: string
  observacion: string | null
  idUsuario: number | null
  producto: OperationProduct | null
  usuario: OperationUser | null
}

export type MovementList = PaginatedResponse<InventoryMovement>

export interface MovementQuery {
  idProducto?: number
  tipo?: MovementType
  idUsuario?: number
  buscar?: string
  desde?: string
  hasta?: string
  pagina: number
  limite: number
}
