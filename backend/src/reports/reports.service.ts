import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ReportDateRangeDto } from './dto/report-date-range.dto';
import { TopProductsQueryDto } from './dto/top-products-query.dto';
import {
  DashboardReport,
  PeriodIndicators,
  ProductIndicators,
} from './interfaces/dashboard-report.interface';
import {
  OperationsReport,
  TopSellingProduct,
} from './interfaces/operations-report.interface';

interface AlertCountRow {
  total: number;
}

interface OperationsRow {
  entradasOperaciones: number;
  entradasUnidades: number;
  entradasTotal: string;
  salidasOperaciones: number;
  salidasUnidades: number;
  salidasTotal: string;
}

@Injectable()
export class ReportsService {
  constructor(private readonly dataSource: DataSource) {}

  async getDashboard(): Promise<DashboardReport> {
    const [products, today, month, alerts] = await Promise.all([
      this.getProductIndicators(),
      this.getPeriodIndicators('CURRENT_DATE'),
      this.getPeriodIndicators("date_trunc('month', CURRENT_DATE)"),
      this.dataSource.query<AlertCountRow[]>(
        'SELECT COUNT(*)::int AS total FROM alertas_stock WHERE atendida = false',
      ),
    ]);

    return {
      generadoEn: new Date().toISOString(),
      productos: products,
      operacionesHoy: today,
      operacionesMes: month,
      alertasPendientes: alerts[0]?.total ?? 0,
    };
  }

  async getOperationsSummary(
    query: ReportDateRangeDto,
  ): Promise<OperationsReport> {
    this.validateDateRange(query);
    const rows = await this.dataSource.query<OperationsRow[]>(
      `SELECT
        (SELECT COUNT(*)::int FROM entradas e
          WHERE e.fecha >= CAST($1 AS date)
            AND e.fecha < CAST($2 AS date) + INTERVAL '1 day') AS "entradasOperaciones",
        (SELECT COALESCE(SUM(de.cantidad), 0)::int
          FROM detalle_entrada de
          INNER JOIN entradas e ON e.id_entrada = de.id_entrada
          WHERE e.fecha >= CAST($1 AS date)
            AND e.fecha < CAST($2 AS date) + INTERVAL '1 day') AS "entradasUnidades",
        (SELECT COALESCE(SUM(e.total), 0)::numeric(16,2)::text FROM entradas e
          WHERE e.fecha >= CAST($1 AS date)
            AND e.fecha < CAST($2 AS date) + INTERVAL '1 day') AS "entradasTotal",
        (SELECT COUNT(*)::int FROM salidas s
          WHERE s.fecha >= CAST($1 AS date)
            AND s.fecha < CAST($2 AS date) + INTERVAL '1 day') AS "salidasOperaciones",
        (SELECT COALESCE(SUM(ds.cantidad), 0)::int
          FROM detalle_salida ds
          INNER JOIN salidas s ON s.id_salida = ds.id_salida
          WHERE s.fecha >= CAST($1 AS date)
            AND s.fecha < CAST($2 AS date) + INTERVAL '1 day') AS "salidasUnidades",
        (SELECT COALESCE(SUM(s.total), 0)::numeric(16,2)::text FROM salidas s
          WHERE s.fecha >= CAST($1 AS date)
            AND s.fecha < CAST($2 AS date) + INTERVAL '1 day') AS "salidasTotal"`,
      [query.desde, query.hasta],
    );
    const row = rows[0];

    return {
      periodo: { desde: query.desde, hasta: query.hasta },
      entradas: {
        operaciones: row.entradasOperaciones,
        unidades: row.entradasUnidades,
        total: row.entradasTotal,
      },
      salidas: {
        operaciones: row.salidasOperaciones,
        unidades: row.salidasUnidades,
        total: row.salidasTotal,
      },
    };
  }

  async getTopSellingProducts(
    query: TopProductsQueryDto,
  ): Promise<TopSellingProduct[]> {
    this.validateDateRange(query);
    return this.dataSource.query<TopSellingProduct[]>(
      `SELECT
        p.id_producto AS "idProducto",
        p.codigo,
        p.nombre,
        COUNT(DISTINCT s.id_salida)::int AS operaciones,
        COALESCE(SUM(ds.cantidad), 0)::int AS "cantidadVendida",
        COALESCE(SUM(ds.subtotal), 0)::numeric(16,2)::text AS ingresos
      FROM detalle_salida ds
      INNER JOIN salidas s ON s.id_salida = ds.id_salida
      INNER JOIN productos p ON p.id_producto = ds.id_producto
      WHERE s.fecha >= CAST($1 AS date)
        AND s.fecha < CAST($2 AS date) + INTERVAL '1 day'
      GROUP BY p.id_producto, p.codigo, p.nombre
      ORDER BY "cantidadVendida" DESC, ingresos DESC, p.nombre ASC
      LIMIT $3`,
      [query.desde, query.hasta, query.limite],
    );
  }

  private async getProductIndicators(): Promise<ProductIndicators> {
    const rows = await this.dataSource.query<ProductIndicators[]>(
      `SELECT
        COUNT(*) FILTER (WHERE estado = true)::int AS "totalActivos",
        COUNT(*) FILTER (
          WHERE estado = true AND stock_actual > 0 AND stock_actual <= stock_minimo
        )::int AS "stockBajo",
        COUNT(*) FILTER (WHERE estado = true AND stock_actual <= 0)::int AS "sinStock",
        COALESCE(SUM(
          CASE WHEN estado = true THEN stock_actual * COALESCE(precio_compra, 0) ELSE 0 END
        ), 0)::numeric(16,2)::text AS "valorCompra",
        COALESCE(SUM(
          CASE WHEN estado = true THEN stock_actual * COALESCE(precio_venta, 0) ELSE 0 END
        ), 0)::numeric(16,2)::text AS "valorVenta"
      FROM productos`,
    );
    return rows[0];
  }

  private async getPeriodIndicators(
    startExpression: 'CURRENT_DATE' | "date_trunc('month', CURRENT_DATE)",
  ): Promise<PeriodIndicators> {
    const rows = await this.dataSource.query<PeriodIndicators[]>(
      `SELECT
        (SELECT COUNT(*)::int FROM entradas
          WHERE fecha >= ${startExpression}
            AND fecha < CURRENT_DATE + INTERVAL '1 day') AS entradas,
        (SELECT COALESCE(SUM(total), 0)::numeric(16,2)::text FROM entradas
          WHERE fecha >= ${startExpression}
            AND fecha < CURRENT_DATE + INTERVAL '1 day') AS "totalEntradas",
        (SELECT COUNT(*)::int FROM salidas
          WHERE fecha >= ${startExpression}
            AND fecha < CURRENT_DATE + INTERVAL '1 day') AS salidas,
        (SELECT COALESCE(SUM(total), 0)::numeric(16,2)::text FROM salidas
          WHERE fecha >= ${startExpression}
            AND fecha < CURRENT_DATE + INTERVAL '1 day') AS "totalSalidas"`,
    );
    return rows[0];
  }

  private validateDateRange(query: ReportDateRangeDto): void {
    if (query.desde > query.hasta) {
      throw new BadRequestException(
        'La fecha desde no puede ser posterior a la fecha hasta',
      );
    }
  }
}
