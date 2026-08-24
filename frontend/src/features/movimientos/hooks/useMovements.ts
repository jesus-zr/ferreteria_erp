import { keepPreviousData, useQuery } from '@tanstack/react-query'

import {
  getMovement,
  getMovements,
} from '@/features/movimientos/services/movements.service'
import type { MovementQuery } from '@/features/movimientos/types/movement.types'

export const movementKeys = {
  all: ['movements'] as const,
  list: (query: MovementQuery) => [...movementKeys.all, 'list', query] as const,
  detail: (idMovement: number) =>
    [...movementKeys.all, 'detail', idMovement] as const,
}

export function useMovements(query: MovementQuery) {
  return useQuery({
    queryKey: movementKeys.list(query),
    queryFn: () => getMovements(query),
    placeholderData: keepPreviousData,
  })
}

export function useMovement(idMovement: number | null) {
  return useQuery({
    queryKey: movementKeys.detail(idMovement ?? 0),
    queryFn: () => getMovement(idMovement ?? 0),
    enabled: idMovement !== null,
  })
}
