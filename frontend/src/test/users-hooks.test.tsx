import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { useUpdateUser, userKeys } from '@/features/usuarios/hooks/useUsers'
import { updateUser } from '@/features/usuarios/services/users.service'

vi.mock('@/features/usuarios/services/users.service', () => ({
  createUser: vi.fn(),
  deactivateUser: vi.fn(),
  getUser: vi.fn(),
  getUsers: vi.fn(),
  reactivateUser: vi.fn(),
  resetUserPassword: vi.fn(),
  updateUser: vi.fn(),
}))

const updatedUser = {
  idUsuario: 5,
  nombres: 'Juan',
  apellidos: 'Pérez',
  correo: 'juan@example.com',
  rol: 'almacen' as const,
  estado: true,
  fechaCreacion: '2026-07-23T15:00:00.000Z',
}

describe('hooks de usuarios', () => {
  it('invalida el listado y el detalle después de actualizar', async () => {
    vi.mocked(updateUser).mockResolvedValue(updatedUser)
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    })
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries')
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    const { result } = renderHook(() => useUpdateUser(), { wrapper })

    await act(async () => {
      await result.current.mutateAsync({
        idUser: 5,
        input: { nombres: 'Juan', rol: 'almacen' },
      })
    })

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: userKeys.lists(),
    })
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: userKeys.detail(5),
    })
  })
})
