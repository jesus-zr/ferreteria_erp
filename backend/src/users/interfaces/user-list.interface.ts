import { Usuario } from '../entities/usuario.entity';

export interface UserList {
  items: Usuario[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}
