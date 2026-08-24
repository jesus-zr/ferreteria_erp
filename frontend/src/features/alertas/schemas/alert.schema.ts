import { z } from 'zod'

import { operationProductSchema } from '@/features/operaciones/schemas/operation.schema'

export const alertSchema = z.object({
  idAlerta: z.number().int().positive(),
  idProducto: z.number().int().positive().nullable(),
  tipoAlerta: z.enum(['stock_bajo', 'sin_stock']).nullable(),
  mensaje: z.string().nullable(),
  atendida: z.boolean(),
  fecha: z.string(),
  producto: operationProductSchema.nullable(),
})

export const alertListSchema = z.object({
  items: z.array(alertSchema),
  total: z.number().int().nonnegative(),
  pagina: z.number().int().positive(),
  limite: z.number().int().positive(),
  totalPaginas: z.number().int().nonnegative(),
})
