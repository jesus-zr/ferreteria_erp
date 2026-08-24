import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'

import { RoleGuard } from '@/features/auth/components/RoleGuard'
import { useAuthStore } from '@/features/auth/store/auth.store'
import type { UserRole } from '@/features/auth/types/auth.types'

function renderProtectedUsersRoute(role: UserRole) {
  useAuthStore.setState({
    accessToken: 'token-de-prueba',
    expiresAt: Date.now() + 60_000,
    isInitialized: true,
    user: {
      idUsuario: 1,
      nombres: 'Usuario',
      apellidos: null,
      correo: 'usuario@example.com',
      rol: role,
      estado: true,
    },
  })

  render(
    <MemoryRouter initialEntries={['/usuarios']}>
      <Routes>
        <Route element={<RoleGuard allowedRoles={['administrador']} />}>
          <Route path="/usuarios" element={<p>Módulo de usuarios</p>} />
        </Route>
        <Route path="/403" element={<p>Acceso denegado</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('protección de /usuarios', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession()
  })

  it.each(['almacen', 'ventas'] as const)(
    'redirige el rol %s a /403',
    (role) => {
      renderProtectedUsersRoute(role)
      expect(screen.getByText('Acceso denegado')).toBeInTheDocument()
    },
  )

  it('permite el acceso al administrador', () => {
    renderProtectedUsersRoute('administrador')
    expect(screen.getByText('Módulo de usuarios')).toBeInTheDocument()
  })
})
