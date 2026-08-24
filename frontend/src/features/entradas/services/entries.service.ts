import {
  entryListSchema,
  entrySchema,
} from '@/features/entradas/schemas/entry.schema'
import type {
  CreateEntryPayload,
  EntryDetail,
  EntryList,
  EntryQuery,
} from '@/features/entradas/types/entry.types'
import { api } from '@/services/api'

export async function getEntries(query: EntryQuery): Promise<EntryList> {
  const response = await api.get<unknown>('/entradas', { params: query })
  return entryListSchema.parse(response.data)
}

export async function getEntry(idEntry: number): Promise<EntryDetail> {
  const response = await api.get<unknown>(`/entradas/${idEntry}`)
  return entrySchema.parse(response.data)
}

export async function createEntry(
  payload: CreateEntryPayload,
): Promise<EntryDetail> {
  const response = await api.post<unknown>('/entradas', payload)
  return entrySchema.parse(response.data)
}
