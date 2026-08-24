import { RolUsuario } from '../../users/entities/usuario.entity';

export interface JwtPayload {
  sub: number;
  correo: string;
  rol: RolUsuario;
}
