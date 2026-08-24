import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { dashboardKeys } from '@/features/dashboard/hooks/useDashboard'
import { productKeys } from '@/features/productos/hooks/useProducts'
import {
  createOutput,
  getOutput,
  getOutputs,
} from '@/features/salidas/services/outputs.service'
import type { OutputQuery } from '@/features/salidas/types/output.types'

export const outputKeys = {
  all: ['outputs'] as const,
  list: (query: OutputQuery) => [...outputKeys.all, 'list', query] as const,
  detail: (idOutput: number) =>
    [...outputKeys.all, 'detail', idOutput] as const,
}

export function useOutputs(query: OutputQuery) {
  return useQuery({
    queryKey: outputKeys.list(query),
    queryFn: () => getOutputs(query),
    placeholderData: keepPreviousData,
  })
}

export function useOutput(idOutput: number | null) {
  return useQuery({
    queryKey: outputKeys.detail(idOutput ?? 0),
    queryFn: () => getOutput(idOutput ?? 0),
    enabled: idOutput !== null,
  })
}

export function useCreateOutput() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createOutput,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: outputKeys.all }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['alerts'] }),
      ])
    },
  })
}
