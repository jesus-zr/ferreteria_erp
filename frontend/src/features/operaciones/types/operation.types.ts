import type { AuthenticatedUser } from '@/features/auth/types/auth.types'
import type { Product } from '@/features/productos/types/product.types'

export type OperationUser = AuthenticatedUser

export type OperationProduct = Pick<
  Product,
  | 'idProducto'
  | 'codigo'
  | 'nombre'
  | 'stockActual'
  | 'stockMinimo'
  | 'precioCompra'
  | 'precioVenta'
>
