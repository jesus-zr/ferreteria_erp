import { Proveedor } from '../entities/proveedor.entity';

export interface SupplierList {
  items: Proveedor[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}
