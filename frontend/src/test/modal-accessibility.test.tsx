import axe from 'axe-core'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import { Modal } from '@/components/ui/Modal'

function ModalHarness() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Abrir formulario
      </button>
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Editar producto"
        description="Actualiza los datos del producto."
      >
        <div>
          <button type="button">Cancelar cambios</button>
          <button type="button">Guardar cambios</button>
        </div>
      </Modal>
    </>
  )
}

describe('Modal', () => {
  it('encierra el foco, cierra con Escape y devuelve el foco al disparador', async () => {
    const user = userEvent.setup()
    render(<ModalHarness />)

    const openButton = screen.getByRole('button', {
      name: 'Abrir formulario',
    })
    await user.click(openButton)

    const closeButton = screen.getByRole('button', { name: 'Cerrar' })
    await waitFor(() => expect(closeButton).toHaveFocus())

    await user.tab({ shift: true })
    expect(
      screen.getByRole('button', { name: 'Guardar cambios' }),
    ).toHaveFocus()

    await user.tab()
    expect(closeButton).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(openButton).toHaveFocus()
  })

  it('no presenta infracciones automáticas de accesibilidad', async () => {
    const user = userEvent.setup()
    render(<ModalHarness />)

    await user.click(
      screen.getByRole('button', {
        name: 'Abrir formulario',
      }),
    )

    const results = await axe.run(document.body, {
      rules: {
        'color-contrast': { enabled: false },
      },
    })

    expect(results.violations).toEqual([])
  })
})
