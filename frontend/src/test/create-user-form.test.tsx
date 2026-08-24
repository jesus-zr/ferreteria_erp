import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { CreateUserForm } from '@/features/usuarios/components/CreateUserForm'

describe('CreateUserForm', () => {
  it('solo ofrece los roles almacén y ventas', () => {
    render(
      <CreateUserForm
        isOpen
        isLoading={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    )

    const roleSelect = screen.getByLabelText('Rol')
    const options = within(roleSelect).getAllByRole('option')

    expect(options.map((option) => option.textContent)).toEqual([
      'Almacén',
      'Ventas',
    ])
    expect(roleSelect).not.toHaveTextContent('Administrador')
  })
})
