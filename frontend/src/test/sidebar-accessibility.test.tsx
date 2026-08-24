import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import { Sidebar } from '@/components/layout/Sidebar'
import type { AuthenticatedUser } from '@/features/auth/types/auth.types'

const user: AuthenticatedUser = {
  idUsuario: 1,
  nombres: 'Jesús',
  apellidos: 'Zelada',
  correo: 'jesus@example.com',
  rol: 'administrador',
  estado: true,
}

function renderSidebar(isMobileOpen: boolean) {
  return render(
    <MemoryRouter>
      <Sidebar
        isCollapsed={false}
        isMobileOpen={isMobileOpen}
        onMobileClose={vi.fn()}
        user={user}
      />
    </MemoryRouter>,
  )
}

describe('Sidebar responsivo', () => {
  it('desactiva la interacción cuando el menú móvil está cerrado', () => {
    renderSidebar(false)

    expect(screen.getByRole('dialog', { hidden: true })).toHaveAttribute(
      'inert',
    )
  })

  it('expone un diálogo modal cuando el menú móvil está abierto', () => {
    renderSidebar(true)

    const sidebar = screen.getByRole('dialog', {
      name: 'Menú de navegación',
    })
    expect(sidebar).toHaveAttribute('aria-modal', 'true')
    expect(sidebar).not.toHaveAttribute('inert')
  })
})
