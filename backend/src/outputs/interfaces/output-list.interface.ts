import { Salida } from '../entities/salida.entity';

export interface OutputList {
  items: Salida[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}
