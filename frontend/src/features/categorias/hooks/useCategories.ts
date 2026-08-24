import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '@/features/categorias/services/categories.service'
import type { CategoryPayload } from '@/features/categorias/types/category.types'

export const categoryKeys = {
  all: ['categories'] as const,
  list: (search: string) => [...categoryKeys.all, 'list', search] as const,
}

export function useCategories(search = '') {
  return useQuery({
    queryKey: categoryKeys.list(search),
    queryFn: () => getCategories(search),
  })
}

export function useCreateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createCategory,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}

export function useUpdateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      idCategory,
      payload,
    }: {
      idCategory: number
      payload: CategoryPayload
    }) => updateCategory(idCategory, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}
