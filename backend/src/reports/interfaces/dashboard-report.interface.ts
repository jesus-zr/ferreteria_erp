export interface ProductIndicators {
  totalActivos: number;
  stockBajo: number;
  sinStock: number;
  valorCompra: string;
  valorVenta: string;
}

export interface PeriodIndicators {
  entradas: number;
  totalEntradas: string;
  salidas: number;
  totalSalidas: string;
}

export interface DashboardReport {
  generadoEn: string;
  productos: ProductIndicators;
  operacionesHoy: PeriodIndicators;
  operacionesMes: PeriodIndicators;
  alertasPendientes: number;
}
