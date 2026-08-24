import {
  outputListSchema,
  outputSchema,
} from '@/features/salidas/schemas/output.schema'
import type {
  CreateOutputPayload,
  OutputDetail,
  OutputList,
  OutputQuery,
} from '@/features/salidas/types/output.types'
import { api } from '@/services/api'

export async function getOutputs(query: OutputQuery): Promise<OutputList> {
  const response = await api.get<unknown>('/salidas', { params: query })
  return outputListSchema.parse(response.data)
}

export async function getOutput(idOutput: number): Promise<OutputDetail> {
  const response = await api.get<unknown>(`/salidas/${idOutput}`)
  return outputSchema.parse(response.data)
}

export async function createOutput(
  payload: CreateOutputPayload,
): Promise<OutputDetail> {
  const response = await api.post<unknown>('/salidas', payload)
  return outputSchema.parse(response.data)
}
