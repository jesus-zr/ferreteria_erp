import { MovimientoInventario } from '../entities/movimiento-inventario.entity';

export interface MovementList {
  items: MovimientoInventario[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}
