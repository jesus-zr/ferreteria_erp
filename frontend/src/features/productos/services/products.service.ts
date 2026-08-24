import {
  productListSchema,
  productSchema,
} from '@/features/productos/schemas/product.schema'
import type {
  Product,
  ProductCreatePayload,
  ProductList,
  ProductQuery,
  ProductUpdatePayload,
} from '@/features/productos/types/product.types'
import { api } from '@/services/api'

export async function getProducts(query: ProductQuery): Promise<ProductList> {
  const response = await api.get<unknown>('/productos', { params: query })
  return productListSchema.parse(response.data)
}

export async function createProduct(
  payload: ProductCreatePayload,
): Promise<Product> {
  const response = await api.post<unknown>('/productos', payload)
  return productSchema.parse(response.data)
}

export async function updateProduct(
  idProduct: number,
  payload: ProductUpdatePayload,
): Promise<Product> {
  const response = await api.patch<unknown>(`/productos/${idProduct}`, payload)
  return productSchema.parse(response.data)
}

export async function deactivateProduct(idProduct: number): Promise<void> {
  await api.delete(`/productos/${idProduct}`)
}

export async function reactivateProduct(idProduct: number): Promise<Product> {
  const response = await api.patch<unknown>(`/productos/${idProduct}/reactivar`)
  return productSchema.parse(response.data)
}
