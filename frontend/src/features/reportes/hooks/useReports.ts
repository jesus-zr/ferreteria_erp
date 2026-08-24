import { useQuery } from '@tanstack/react-query'

import {
  getOperationsReport,
  getTopSellingProducts,
} from '@/features/reportes/services/reports.service'
import type { ReportDateRange } from '@/features/reportes/types/report.types'

export const reportKeys = {
  all: ['reports'] as const,
  operations: (range: ReportDateRange) =>
    [...reportKeys.all, 'operations', range] as const,
  topProducts: (range: ReportDateRange, limit: number) =>
    [...reportKeys.all, 'top-products', range, limit] as const,
}

export function useOperationsReport(range: ReportDateRange, enabled: boolean) {
  return useQuery({
    queryKey: reportKeys.operations(range),
    queryFn: () => getOperationsReport(range),
    enabled,
  })
}

export function useTopSellingProducts(range: ReportDateRange, limit: number) {
  return useQuery({
    queryKey: reportKeys.topProducts(range, limit),
    queryFn: () => getTopSellingProducts(range, limit),
  })
}
