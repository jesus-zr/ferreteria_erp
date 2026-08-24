import { describe, expect, it } from 'vitest'

import {
  createUserFormSchema,
  systemUserSchema,
} from '@/features/usuarios/schemas/user.schema'

const validForm = {
  nombres: 'Juan Carlos',
  apellidos: 'Pérez López',
  correo: 'juan@example.com',
  rol: 'ventas',
  password: 'clave-segura',
  confirmPassword: 'clave-segura',
}

describe('validación de usuarios', () => {
  it('acepta únicamente roles gestionables', () => {
    expect(createUserFormSchema.safeParse(validForm).success).toBe(true)
    expect(
      createUserFormSchema.safeParse({
        ...validForm,
        rol: 'administrador',
      }).success,
    ).toBe(false)
  })

  it('exige confirmación coincidente y respeta el límite de 72 bytes', () => {
    expect(
      createUserFormSchema.safeParse({
        ...validForm,
        confirmPassword: 'otra-clave',
      }).success,
    ).toBe(false)
    expect(
      createUserFormSchema.safeParse({
        ...validForm,
        password: '🔐'.repeat(19),
        confirmPassword: '🔐'.repeat(19),
      }).success,
    ).toBe(false)
  })

  it('nunca incorpora la contraseña al usuario transportado', () => {
    const user = systemUserSchema.parse({
      idUsuario: 5,
      nombres: 'Juan',
      apellidos: null,
      correo: 'juan@example.com',
      rol: 'almacen',
      estado: true,
      fechaCreacion: '2026-07-23T15:00:00.000Z',
      password: 'no-debe-conservarse',
    })

    expect(user).not.toHaveProperty('password')
  })
})
