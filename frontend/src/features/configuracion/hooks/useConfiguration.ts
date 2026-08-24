import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  getConfiguration,
  updateConfiguration,
} from '@/features/configuracion/services/configuration.service'

export const configurationKeys = {
  detail: ['configuration'] as const,
}

export function useConfiguration() {
  return useQuery({
    queryKey: configurationKeys.detail,
    queryFn: getConfiguration,
  })
}

export function useUpdateConfiguration() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateConfiguration,
    onSuccess: (configuration) => {
      queryClient.setQueryData(configurationKeys.detail, configuration)
    },
  })
}
