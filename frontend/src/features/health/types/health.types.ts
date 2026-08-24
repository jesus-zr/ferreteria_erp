import { z } from 'zod'

export const healthResponseSchema = z.object({
  status: z.string(),
  service: z.string(),
  database: z.string(),
  timestamp: z.string(),
})

export type HealthResponse = z.infer<typeof healthResponseSchema>

export function getDatabaseStatus(health: HealthResponse) {
  return health.database
}
