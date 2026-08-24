import { AlertaStock } from '../entities/alerta-stock.entity';

export interface AlertList {
  items: AlertaStock[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
}
