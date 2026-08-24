import { describe, expect, it } from 'vitest'

import { loginSchema } from '@/features/auth/schemas/auth.schema'
import { configurationFormSchema } from '@/features/configuracion/schemas/configuration.schema'

const validConfiguration = {
  nombreEmpresa: 'J&P Huascarán',
  ruc: '20123456789',
  moneda: 'PEN',
  zonaHoraria: 'America/Lima',
  direccion: 'Lima',
  telefono: '+51 999 999 999',
  correo: 'contacto@empresa.pe',
}

describe('validaciones críticas', () => {
  it('rechaza credenciales incompletas', () => {
    expect(
      loginSchema.safeParse({ correo: 'correo-invalido', password: '123' })
        .success,
    ).toBe(false)
  })

  it('acepta una configuración empresarial válida', () => {
    expect(configurationFormSchema.safeParse(validConfiguration).success).toBe(
      true,
    )
  })

  it('rechaza RUC y zona horaria inválidos', () => {
    expect(
      configurationFormSchema.safeParse({
        ...validConfiguration,
        ruc: '123',
        zonaHoraria: 'Zona/Inventada',
      }).success,
    ).toBe(false)
  })
})
