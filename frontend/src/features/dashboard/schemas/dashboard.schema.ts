import { z } from 'zod'

const nonNegativeIntegerSchema = z.number().int().nonnegative()

const productIndicatorsSchema = z.object({
  totalActivos: nonNegativeIntegerSchema,
  stockBajo: nonNegativeIntegerSchema,
  sinStock: nonNegativeIntegerSchema,
  valorCompra: z.string(),
  valorVenta: z.string(),
})

const periodIndicatorsSchema = z.object({
  entradas: nonNegativeIntegerSchema,
  totalEntradas: z.string(),
  salidas: nonNegativeIntegerSchema,
  totalSalidas: z.string(),
})

export const dashboardReportSchema = z.object({
  generadoEn: z.iso.datetime(),
  productos: productIndicatorsSchema,
  operacionesHoy: periodIndicatorsSchema,
  operacionesMes: periodIndicatorsSchema,
  alertasPendientes: nonNegativeIntegerSchema,
})
