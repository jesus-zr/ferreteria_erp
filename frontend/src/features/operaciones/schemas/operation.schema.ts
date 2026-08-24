import { authenticatedUserSchema } from '@/features/auth/schemas/auth.schema'
import { productSchema } from '@/features/productos/schemas/product.schema'

export const operationUserSchema = authenticatedUserSchema

export const operationProductSchema = productSchema.pick({
  idProducto: true,
  codigo: true,
  nombre: true,
  stockActual: true,
  stockMinimo: true,
  precioCompra: true,
  precioVenta: true,
})
