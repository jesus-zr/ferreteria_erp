import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  getUsers,
  resetUserPassword,
} from '@/features/usuarios/services/users.service'
import { api } from '@/services/api'

vi.mock('@/services/api', () => ({
  api: {
    delete: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
    post: vi.fn(),
  },
}))

const listResponse = {
  items: [
    {
      idUsuario: 5,
      nombres: 'Juan',
      apellidos: null,
      correo: 'juan@example.com',
      rol: 'ventas',
      estado: true,
      fechaCreacion: '2026-07-23T15:00:00.000Z',
    },
  ],
  total: 1,
  pagina: 1,
  limite: 20,
  totalPaginas: 1,
}

describe('servicio de usuarios', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('omite búsqueda vacía y parámetros indefinidos', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: listResponse } as never)

    await getUsers({
      buscar: '   ',
      pagina: 1,
      limite: 20,
    })

    expect(api.get).toHaveBeenCalledWith('/usuarios', {
      params: { pagina: 1, limite: 20 },
    })
  })

  it('maneja el restablecimiento 204 sin interpretar contenido JSON', async () => {
    vi.mocked(api.patch).mockResolvedValue({
      status: 204,
      data: undefined,
    } as never)

    await expect(
      resetUserPassword(5, { password: 'nueva-clave-segura' }),
    ).resolves.toBeUndefined()
    expect(api.patch).toHaveBeenCalledWith('/usuarios/5/password', {
      password: 'nueva-clave-segura',
    })
  })
})
