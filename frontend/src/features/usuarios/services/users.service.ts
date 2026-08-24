import {
  systemUserSchema,
  userListSchema,
} from '@/features/usuarios/schemas/user.schema'
import type {
  CreateUserInput,
  ResetUserPasswordInput,
  SystemUser,
  UpdateUserInput,
  UserList,
  UserListParams,
} from '@/features/usuarios/types/user.types'
import { api } from '@/services/api'

function normalizeUserListParams(params: UserListParams): UserListParams {
  const search = params.buscar?.trim()

  return {
    ...(search ? { buscar: search } : {}),
    ...(params.rol ? { rol: params.rol } : {}),
    ...(params.estado === undefined ? {} : { estado: params.estado }),
    ...(params.pagina === undefined ? {} : { pagina: params.pagina }),
    ...(params.limite === undefined ? {} : { limite: params.limite }),
  }
}

export async function getUsers(params: UserListParams): Promise<UserList> {
  const response = await api.get<unknown>('/usuarios', {
    params: normalizeUserListParams(params),
  })
  return userListSchema.parse(response.data)
}

export async function getUser(idUser: number): Promise<SystemUser> {
  const response = await api.get<unknown>(`/usuarios/${idUser}`)
  return systemUserSchema.parse(response.data)
}

export async function createUser(input: CreateUserInput): Promise<SystemUser> {
  const response = await api.post<unknown>('/usuarios', input)
  return systemUserSchema.parse(response.data)
}

export async function updateUser(
  idUser: number,
  input: UpdateUserInput,
): Promise<SystemUser> {
  const response = await api.patch<unknown>(`/usuarios/${idUser}`, input)
  return systemUserSchema.parse(response.data)
}

export async function resetUserPassword(
  idUser: number,
  input: ResetUserPasswordInput,
): Promise<void> {
  await api.patch(`/usuarios/${idUser}/password`, input)
}

export async function deactivateUser(idUser: number): Promise<void> {
  await api.delete(`/usuarios/${idUser}`)
}

export async function reactivateUser(idUser: number): Promise<SystemUser> {
  const response = await api.patch<unknown>(`/usuarios/${idUser}/reactivar`)
  return systemUserSchema.parse(response.data)
}
