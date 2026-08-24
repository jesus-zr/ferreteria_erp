import { z } from 'zod'

const dateRangeSchema = z.object({
  desde: z.string(),
  hasta: z.string(),
})

const operationTotalsSchema = z.object({
  operaciones: z.number().int().nonnegative(),
  unidades: z.number().int().nonnegative(),
  total: z.string(),
})

export const operationsReportSchema = z.object({
  periodo: dateRangeSchema,
  entradas: operationTotalsSchema,
  salidas: operationTotalsSchema,
})

export const topSellingProductSchema = z.object({
  idProducto: z.number().int().positive(),
  codigo: z.string(),
  nombre: z.string(),
  operaciones: z.number().int().nonnegative(),
  cantidadVendida: z.number().int().nonnegative(),
  ingresos: z.string(),
})

export const topSellingProductsSchema = z.array(topSellingProductSchema)
