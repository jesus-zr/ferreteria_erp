import { Producto } from '../entities/producto.entity';

export interface ProductList {
  items: Producto[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}
