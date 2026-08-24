import {
  operationsReportSchema,
  topSellingProductsSchema,
} from '@/features/reportes/schemas/report.schema'
import type {
  OperationsReport,
  ReportDateRange,
  TopSellingProduct,
} from '@/features/reportes/types/report.types'
import { api } from '@/services/api'

export async function getOperationsReport(
  range: ReportDateRange,
): Promise<OperationsReport> {
  const response = await api.get<unknown>('/reportes/resumen-operaciones', {
    params: range,
  })
  return operationsReportSchema.parse(response.data)
}

export async function getTopSellingProducts(
  range: ReportDateRange,
  limit: number,
): Promise<TopSellingProduct[]> {
  const response = await api.get<unknown>('/reportes/productos-mas-vendidos', {
    params: { ...range, limite: limit },
  })
  return topSellingProductsSchema.parse(response.data)
}
