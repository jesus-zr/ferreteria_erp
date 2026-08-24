import { Entrada } from '../entities/entrada.entity';

export interface EntryList {
  items: Entrada[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}
