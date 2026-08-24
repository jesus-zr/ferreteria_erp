export type UserRole = 'administrador' | 'almacen' | 'ventas'

export interface AuthenticatedUser {
  idUsuario: number
  nombres: string
  apellidos: string | null
  correo: string
  rol: UserRole
  estado: boolean
}

export interface LoginCredentials {
  correo: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  usuario: AuthenticatedUser
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  administrador: 'Administrador',
  almacen: 'Almacén',
  ventas: 'Ventas',
}
