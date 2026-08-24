import { describe, expect, it } from 'vitest'

import { normalizeHttpError } from '@/utils/http-error'

describe('normalizeHttpError', () => {
  it('normaliza los mensajes múltiples de NestJS', () => {
    const error = normalizeHttpError({
      isAxiosError: true,
      message: 'Request failed with status code 400',
      response: {
        status: 400,
        data: {
          statusCode: 400,
          message: ['El RUC no es válido', 'El correo no es válido'],
          error: 'Bad Request',
        },
      },
    })

    expect(error.message).toBe('El RUC no es válido')
    expect(error.statusCode).toBe(400)
    expect(error.details).toEqual([
      'El RUC no es válido',
      'El correo no es válido',
    ])
  })

  it('ofrece mensajes accionables ante red y timeout', () => {
    const networkError = normalizeHttpError({
      isAxiosError: true,
      code: 'ERR_NETWORK',
      message: 'Network Error',
    })
    const timeoutError = normalizeHttpError({
      isAxiosError: true,
      code: 'ETIMEDOUT',
      message: 'Timeout',
    })

    expect(networkError.message).toContain('conectar con el backend')
    expect(timeoutError.message).toContain('tardó demasiado')
  })
})
