import { z } from 'zod'

import {
  operationProductSchema,
  operationUserSchema,
} from '@/features/operaciones/schemas/operation.schema'
import { supplierSchema } from '@/features/proveedores/schemas/supplier.schema'

const entrySummarySchema = z.object({
  idEntrada: z.number().int().positive(),
  idProveedor: z.number().int().positive().nullable(),
  numeroFactura: z.string().nullable(),
  fecha: z.string(),
  idUsuario: z.number().int().positive().nullable(),
  total: z.string().nullable(),
  proveedor: supplierSchema.nullable(),
  usuario: operationUserSchema.nullable(),
})

const entryDetailLineSchema = z.object({
  idDetalle: z.number().int().positive(),
  idEntrada: z.number().int().positive().nullable(),
  idProducto: z.number().int().positive().nullable(),
  cantidad: z.number().int().positive(),
  precioUnitario: z.string().nullable(),
  subtotal: z.string().nullable(),
  producto: operationProductSchema.nullable(),
})

export const entrySchema = entrySummarySchema.extend({
  detalles: z.array(entryDetailLineSchema),
})

export const entryListSchema = z.object({
  items: z.array(entrySummarySchema),
  total: z.number().int().nonnegative(),
  pagina: z.number().int().positive(),
  limite: z.number().int().positive(),
  totalPaginas: z.number().int().nonnegative(),
})

const quantitySchema = z
  .string()
  .trim()
  .regex(/^\d+$/, 'Ingresa una cantidad entera')
  .refine(
    (value) => Number(value) >= 1 && Number(value) <= 2_147_483_647,
    'La cantidad debe ser mayor que cero',
  )

const unitPriceSchema = z
  .string()
  .trim()
  .regex(/^\d+(?:[.,]\d{1,2})?$/, 'Ingresa un precio con máximo 2 decimales')
  .refine(
    (value) => Number(value.replace(',', '.')) <= 99_999_999.99,
    'El precio supera el límite permitido',
  )

const entryFormDetailSchema = z.object({
  idProducto: z.number().int().positive(),
  productCode: z.string(),
  productName: z.string(),
  stockActual: z.number().int(),
  precioCompra: z.string().nullable(),
  precioVenta: z.string().nullable(),
  cantidad: quantitySchema,
  precioUnitario: unitPriceSchema,
})

export const entryFormSchema = z
  .object({
    idProveedor: z.string(),
    numeroFactura: z
      .string()
      .trim()
      .max(50, 'La factura no puede superar 50 caracteres'),
    detalles: z
      .array(entryFormDetailSchema)
      .min(1, 'Agrega al menos un producto')
      .max(100, 'La entrada no puede superar 100 productos'),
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
  })

export type EntryFormValues = z.infer<typeof entryFormSchema>
