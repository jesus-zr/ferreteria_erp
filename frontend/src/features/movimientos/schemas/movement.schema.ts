import { z } from 'zod'

import {
  operationProductSchema,
  operationUserSchema,
} from '@/features/operaciones/schemas/operation.schema'

export const movementSchema = z.object({
  idMovimiento: z.number().int().positive(),
  idProducto: z.number().int().positive().nullable(),
  tipo: z.enum(['entrada', 'salida']),
  cantidad: z.number().int().positive(),
  stockAnterior: z.number().int().nullable(),
  stockNuevo: z.number().int().nullable(),
  fecha: z.string(),
  observacion: z.string().nullable(),
  idUsuario: z.number().int().positive().nullable(),
  producto: operationProductSchema.nullable(),
  usuario: operationUserSchema.nullable(),
})

export const movementListSchema = z.object({
  items: z.array(movementSchema),
  total: z.number().int().nonnegative(),
  pagina: z.number().int().positive(),
  limite: z.number().int().positive(),
  totalPaginas: z.number().int().nonnegative(),
})
