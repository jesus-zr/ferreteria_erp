import {
  alertListSchema,
  alertSchema,
} from '@/features/alertas/schemas/alert.schema'
import type {
  AlertList,
  AlertQuery,
  StockAlert,
} from '@/features/alertas/types/alert.types'
import { api } from '@/services/api'

export async function getAlerts(query: AlertQuery): Promise<AlertList> {
  const response = await api.get<unknown>('/alertas-stock', { params: query })
  return alertListSchema.parse(response.data)
}

export async function getAlert(idAlert: number): Promise<StockAlert> {
  const response = await api.get<unknown>(`/alertas-stock/${idAlert}`)
  return alertSchema.parse(response.data)
}

export async function attendAlert(idAlert: number): Promise<StockAlert> {
  const response = await api.patch<unknown>(`/alertas-stock/${idAlert}/atender`)
  return alertSchema.parse(response.data)
}
