import { RolUsuario } from '../../users/entities/usuario.entity';

export interface AuthenticatedUser {
  idUsuario: number;
  nombres: string;
  apellidos: string | null;
  correo: string;
  rol: RolUsuario;
  estado: boolean;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  usuario: AuthenticatedUser;
}
