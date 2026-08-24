import {
  healthResponseSchema,
  type HealthResponse,
} from '@/features/health/types/health.types'
import { api } from '@/services/api'

export async function getHealth(): Promise<HealthResponse> {
  const response = await api.get<unknown>('/health')
  return healthResponseSchema.parse(response.data)
}
