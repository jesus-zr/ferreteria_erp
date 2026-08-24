import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { dashboardKeys } from '@/features/dashboard/hooks/useDashboard'
import {
  createProduct,
  deactivateProduct,
  getProducts,
  reactivateProduct,
  updateProduct,
} from '@/features/productos/services/products.service'
import type {
  ProductCreatePayload,
  ProductQuery,
  ProductUpdatePayload,
} from '@/features/productos/types/product.types'

export const productKeys = {
  all: ['products'] as const,
  list: (query: ProductQuery) => [...productKeys.all, 'list', query] as const,
}

export function useProducts(query: ProductQuery) {
  return useQuery({
    queryKey: productKeys.list(query),
    queryFn: () => getProducts(query),
    placeholderData: keepPreviousData,
  })
}

function useInvalidateProducts() {
  const queryClient = useQueryClient()

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
    ])
  }
}

export function useCreateProduct() {
  const invalidate = useInvalidateProducts()
  return useMutation({ mutationFn: createProduct, onSuccess: invalidate })
}

export function useUpdateProduct() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({
      idProduct,
      payload,
    }: {
      idProduct: number
      payload: ProductUpdatePayload
    }) => updateProduct(idProduct, payload),
    onSuccess: invalidate,
  })
}

export function useDeactivateProduct() {
  const invalidate = useInvalidateProducts()
  return useMutation({ mutationFn: deactivateProduct, onSuccess: invalidate })
}

export function useReactivateProduct() {
  const invalidate = useInvalidateProducts()
  return useMutation({ mutationFn: reactivateProduct, onSuccess: invalidate })
}

export type { ProductCreatePayload }
