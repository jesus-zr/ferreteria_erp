import {
  movementListSchema,
  movementSchema,
} from '@/features/movimientos/schemas/movement.schema'
import type {
  InventoryMovement,
  MovementList,
  MovementQuery,
} from '@/features/movimientos/types/movement.types'
import { api } from '@/services/api'

export async function getMovements(
  query: MovementQuery,
): Promise<MovementList> {
  const response = await api.get<unknown>('/movimientos-inventario', {
    params: query,
  })
  return movementListSchema.parse(response.data)
}

export async function getMovement(
  idMovement: number,
): Promise<InventoryMovement> {
  const response = await api.get<unknown>(
    `/movimientos-inventario/${idMovement}`,
  )
  return movementSchema.parse(response.data)
}
