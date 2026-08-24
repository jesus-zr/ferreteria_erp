import type { PaginatedResponse } from '@/types/api.types'

export type ManageableUserRole = 'almacen' | 'ventas'

export interface SystemUser {
  apellidos: string | null
  correo: string
  estado: boolean
  fechaCreacion: string
  idUsuario: number
  nombres: string
  rol: ManageableUserRole
}

export interface UserListParams {
  buscar?: string
  estado?: boolean
  limite?: number
  pagina?: number
  rol?: ManageableUserRole
}

export interface CreateUserInput {
  apellidos?: string | null
  correo: string
  nombres: string
  password: string
  rol: ManageableUserRole
}

export interface UpdateUserInput {
  apellidos?: string | null
  correo?: string
  nombres?: string
  rol?: ManageableUserRole
}

export interface ResetUserPasswordInput {
  password: string
}

export type UserList = PaginatedResponse<SystemUser>

export const MANAGEABLE_USER_ROLE_LABELS: Record<ManageableUserRole, string> = {
  almacen: 'Almacén',
  ventas: 'Ventas',
}
