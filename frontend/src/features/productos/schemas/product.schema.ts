import { z } from 'zod'

import { warehouseLocationSchema } from '@/features/almacen/schemas/warehouse.schema'
import { categorySchema } from '@/features/categorias/schemas/category.schema'

export const productSchema = z.object({
  idProducto: z.number().int().positive(),
  codigo: z.string(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
  idCategoria: z.number().int().positive().nullable(),
  idUbicacion: z.number().int().positive().nullable(),
  stockActual: z.number().int(),
  stockMinimo: z.number().int().nonnegative(),
  stockInicial: z.number().int().nonnegative(),
  precioCompra: z.string().nullable(),
  precioVenta: z.string().nullable(),
  estado: z.boolean(),
  fechaCreacion: z.string(),
  categoria: categorySchema.nullable(),
  ubicacion: warehouseLocationSchema.nullable(),
  estadoStock: z.enum(['sin_stock', 'bajo', 'disponible']),
})

export const productListSchema = z.object({
  items: z.array(productSchema),
  total: z.number().int().nonnegative(),
  pagina: z.number().int().positive(),
  limite: z.number().int().positive(),
  totalPaginas: z.number().int().nonnegative(),
})

const moneyInputSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || /^\d+(?:[.,]\d{1,2})?$/.test(value),
    'Ingresa un importe válido con máximo 2 decimales',
  )

export const productFormSchema = z.object({
  codigo: z
    .string()
    .trim()
    .min(1, 'El código es obligatorio')
    .max(30, 'El código no puede superar 30 caracteres')
    .regex(
      /^[A-Za-z0-9._/-]+$/,
      'Usa solo letras, números, punto, guion o barra',
    ),
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(150, 'El nombre no puede superar 150 caracteres'),
  descripcion: z.string(),
  idCategoria: z.string(),
  idUbicacion: z.string(),
  stockMinimo: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Ingresa un número entero igual o mayor que cero'),
  stockInicial: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Ingresa un número entero igual o mayor que cero'),
  precioCompra: moneyInputSchema,
  precioVenta: moneyInputSchema,
})

export type ProductFormValues = z.infer<typeof productFormSchema>
