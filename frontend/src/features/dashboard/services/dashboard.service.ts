import { dashboardReportSchema } from '@/features/dashboard/schemas/dashboard.schema'
import type { DashboardReport } from '@/features/dashboard/types/dashboard.types'
import { api } from '@/services/api'

export async function getDashboard(): Promise<DashboardReport> {
  const response = await api.get<unknown>('/reportes/dashboard')
  return dashboardReportSchema.parse(response.data)
}
