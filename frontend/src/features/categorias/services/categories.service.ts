import {
  categoriesSchema,
  categorySchema,
} from '@/features/categorias/schemas/category.schema'
import type {
  Category,
  CategoryPayload,
} from '@/features/categorias/types/category.types'
import { api } from '@/services/api'

export async function getCategories(search = ''): Promise<Category[]> {
  const response = await api.get<unknown>('/categorias', {
    params: search ? { buscar: search } : undefined,
  })
  return categoriesSchema.parse(response.data)
}

export async function createCategory(
  payload: CategoryPayload,
): Promise<Category> {
  const response = await api.post<unknown>('/categorias', payload)
  return categorySchema.parse(response.data)
}

export async function updateCategory(
  idCategory: number,
  payload: CategoryPayload,
): Promise<Category> {
  const response = await api.patch<unknown>(
    `/categorias/${idCategory}`,
    payload,
  )
  return categorySchema.parse(response.data)
}

export async function deleteCategory(idCategory: number): Promise<void> {
  await api.delete(`/categorias/${idCategory}`)
}
