import type { WarehouseLocation } from '@/features/almacen/types/warehouse.types'
import type { Category } from '@/features/categorias/types/category.types'
import type { PaginatedResponse } from '@/types/api.types'

export type StockStatus = 'sin_stock' | 'bajo' | 'disponible'

export interface Product {
  idProducto: number
  codigo: string
  nombre: string
  descripcion: string | null
  idCategoria: number | null
  idUbicacion: number | null
  stockActual: number
  stockMinimo: number
  stockInicial: number
  precioCompra: string | null
  precioVenta: string | null
  estado: boolean
  fechaCreacion: string
  categoria: Category | null
  ubicacion: WarehouseLocation | null
  estadoStock: StockStatus
}

export type ProductList = PaginatedResponse<Product>

export interface ProductQuery {
  buscar?: string
  idCategoria?: number
  idUbicacion?: number
  estado: boolean
  stockBajo?: boolean
  pagina: number
  limite: number
}

export interface ProductWritePayload {
  codigo: string
  nombre: string
  descripcion: string | null
  idCategoria: number | null
  idUbicacion: number | null
  stockMinimo: number
  precioCompra: number | null
  precioVenta: number | null
}

export interface ProductCreatePayload extends ProductWritePayload {
  stockInicial: number
}

export type ProductUpdatePayload = ProductWritePayload
