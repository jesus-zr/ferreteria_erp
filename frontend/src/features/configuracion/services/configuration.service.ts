import {
  configurationSchema,
  nullableConfigurationSchema,
} from '@/features/configuracion/schemas/configuration.schema'
import type {
  CompanyConfiguration,
  ConfigurationPayload,
} from '@/features/configuracion/types/configuration.types'
import { api } from '@/services/api'

export async function getConfiguration(): Promise<CompanyConfiguration | null> {
  const response = await api.get<unknown>('/configuracion')
  return nullableConfigurationSchema.parse(response.data)
}

export async function updateConfiguration(
  payload: ConfigurationPayload,
): Promise<CompanyConfiguration> {
  const response = await api.patch<unknown>('/configuracion', payload)
  return configurationSchema.parse(response.data)
}
