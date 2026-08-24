import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  attendAlert,
  getAlert,
  getAlerts,
} from '@/features/alertas/services/alerts.service'
import type { AlertQuery } from '@/features/alertas/types/alert.types'
import { dashboardKeys } from '@/features/dashboard/hooks/useDashboard'

export const alertKeys = {
  all: ['alerts'] as const,
  list: (query: AlertQuery) => [...alertKeys.all, 'list', query] as const,
  detail: (idAlert: number) => [...alertKeys.all, 'detail', idAlert] as const,
}

export function useAlerts(query: AlertQuery) {
  return useQuery({
    queryKey: alertKeys.list(query),
    queryFn: () => getAlerts(query),
    placeholderData: keepPreviousData,
  })
}

export function useAlert(idAlert: number | null) {
  return useQuery({
    queryKey: alertKeys.detail(idAlert ?? 0),
    queryFn: () => getAlert(idAlert ?? 0),
    enabled: idAlert !== null,
  })
}

export function useAttendAlert() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: attendAlert,
    onSuccess: async (alert) => {
      queryClient.setQueryData(alertKeys.detail(alert.idAlerta), alert)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: alertKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ])
    },
  })
}
