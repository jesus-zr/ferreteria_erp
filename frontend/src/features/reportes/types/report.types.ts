export interface ReportDateRange {
  desde: string
  hasta: string
}

export interface OperationTotals {
  operaciones: number
  unidades: number
  total: string
}

export interface OperationsReport {
  periodo: ReportDateRange
  entradas: OperationTotals
  salidas: OperationTotals
}

export interface TopSellingProduct {
  idProducto: number
  codigo: string
  nombre: string
  operaciones: number
  cantidadVendida: number
  ingresos: string
}
