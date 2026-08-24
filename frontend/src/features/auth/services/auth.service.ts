import {
  authenticatedUserSchema,
  loginResponseSchema,
} from '@/features/auth/schemas/auth.schema'
import type {
  AuthenticatedUser,
  LoginCredentials,
  LoginResponse,
} from '@/features/auth/types/auth.types'
import { api } from '@/services/api'

export async function login(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  const response = await api.post<unknown>('/auth/login', credentials)
  return loginResponseSchema.parse(response.data)
}

export async function getProfile(): Promise<AuthenticatedUser> {
  const response = await api.get<unknown>('/auth/perfil')
  return authenticatedUserSchema.parse(response.data)
}
