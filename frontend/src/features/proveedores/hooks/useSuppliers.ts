import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  createSupplier,
  deleteSupplier,
  getSuppliers,
  updateSupplier,
} from '@/features/proveedores/services/suppliers.service'
import type {
  SupplierPayload,
  SupplierQuery,
} from '@/features/proveedores/types/supplier.types'

export const supplierKeys = {
  all: ['suppliers'] as const,
  list: (query: SupplierQuery) => [...supplierKeys.all, 'list', query] as const,
}

export function useSuppliers(query: SupplierQuery) {
  return useQuery({
    queryKey: supplierKeys.list(query),
    queryFn: () => getSuppliers(query),
    placeholderData: keepPreviousData,
  })
}

function useInvalidateSuppliers() {
  const queryClient = useQueryClient()
  return async () => {
    await queryClient.invalidateQueries({ queryKey: supplierKeys.all })
  }
}

export function useCreateSupplier() {
  const invalidate = useInvalidateSuppliers()
  return useMutation({ mutationFn: createSupplier, onSuccess: invalidate })
}

export function useUpdateSupplier() {
  const invalidate = useInvalidateSuppliers()
  return useMutation({
    mutationFn: ({
      idSupplier,
      payload,
    }: {
      idSupplier: number
      payload: SupplierPayload
    }) => updateSupplier(idSupplier, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteSupplier() {
  const invalidate = useInvalidateSuppliers()
  return useMutation({ mutationFn: deleteSupplier, onSuccess: invalidate })
}
