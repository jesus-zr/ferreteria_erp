import type { OperationProduct } from '@/features/operaciones/types/operation.types'
import type { PaginatedResponse } from '@/types/api.types'

export type StockAlertType = 'stock_bajo' | 'sin_stock'

export interface StockAlert {
  idAlerta: number
  idProducto: number | null
  tipoAlerta: StockAlertType | null
  mensaje: string | null
  atendida: boolean
  fecha: string
  producto: OperationProduct | null
}

export type AlertList = PaginatedResponse<StockAlert>

export interface AlertQuery {
  idProducto?: number
  tipoAlerta?: StockAlertType
  atendida?: boolean
  buscar?: string
  pagina: number
  limite: number
}
