import { z } from 'zod'

import {
  operationProductSchema,
  operationUserSchema,
} from '@/features/operaciones/schemas/operation.schema'

const outputSummarySchema = z.object({
  idSalida: z.number().int().positive(),
  fecha: z.string(),
  idUsuario: z.number().int().positive().nullable(),
  total: z.string().nullable(),
  usuario: operationUserSchema.nullable(),
})

const outputDetailLineSchema = z.object({
  idDetalle: z.number().int().positive(),
  idSalida: z.number().int().positive().nullable(),
  idProducto: z.number().int().positive().nullable(),
  cantidad: z.number().int().positive(),
  precioUnitario: z.string().nullable(),
  subtotal: z.string().nullable(),
  producto: operationProductSchema.nullable(),
})

export const outputSchema = outputSummarySchema.extend({
  detalles: z.array(outputDetailLineSchema),
})

export const outputListSchema = z.object({
  items: z.array(outputSummarySchema),
  total: z.number().int().nonnegative(),
  pagina: z.number().int().positive(),
  limite: z.number().int().positive(),
  totalPaginas: z.number().int().nonnegative(),
})

const outputFormDetailSchema = z.object({
  idProducto: z.number().int().positive(),
  productCode: z.string(),
  productName: z.string(),
  stockActual: z.number().int().nonnegative(),
  precioCompra: z.string().nullable(),
  precioVenta: z.string(),
  cantidad: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Ingresa una cantidad entera')
    .refine(
      (value) => Number(value) >= 1 && Number(value) <= 2_147_483_647,
      'La cantidad debe ser mayor que cero',
    ),
})

export const outputFormSchema = z
  .object({
    detalles: z
      .array(outputFormDetailSchema)
      .min(1, 'Agrega al menos un producto')
      .max(100, 'La salida no puede superar 100 productos'),
  })
  .superRefine((values, context) => {
    const ids = values.detalles.map((detail) => detail.idProducto)
    if (new Set(ids).size !== ids.length) {
      context.addIssue({
        code: 'custom',
        path: ['detalles'],
        message: 'Un producto no puede repetirse',
      })
    }

    values.detalles.forEach((detail, index) => {
      if (Number(detail.cantidad) > detail.stockActual) {
        context.addIssue({
          code: 'custom',
          path: ['detalles', index, 'cantidad'],
          message: `Solo hay ${detail.stockActual} unidades disponibles`,
        })
      }
    })
  })

export type OutputFormValues = z.infer<typeof outputFormSchema>
