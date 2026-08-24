import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import { dashboardKeys } from '@/features/dashboard/hooks/useDashboard'
import {
  createEntry,
  getEntries,
  getEntry,
} from '@/features/entradas/services/entries.service'
import type { EntryQuery } from '@/features/entradas/types/entry.types'
import { productKeys } from '@/features/productos/hooks/useProducts'

export const entryKeys = {
  all: ['entries'] as const,
  list: (query: EntryQuery) => [...entryKeys.all, 'list', query] as const,
  detail: (idEntry: number) => [...entryKeys.all, 'detail', idEntry] as const,
}

export function useEntries(query: EntryQuery) {
  return useQuery({
    queryKey: entryKeys.list(query),
    queryFn: () => getEntries(query),
    placeholderData: keepPreviousData,
  })
}

export function useEntry(idEntry: number | null) {
  return useQuery({
    queryKey: entryKeys.detail(idEntry ?? 0),
    queryFn: () => getEntry(idEntry ?? 0),
    enabled: idEntry !== null,
  })
}

export function useCreateEntry() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createEntry,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: entryKeys.all }),
        queryClient.invalidateQueries({ queryKey: productKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['alerts'] }),
      ])
    },
  })
}
