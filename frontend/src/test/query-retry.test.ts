import { describe, expect, it } from 'vitest'

import { HttpError } from '@/utils/http-error'
import { shouldRetryQuery } from '@/utils/query-retry'

describe('shouldRetryQuery', () => {
  it('no repite errores HTTP del cliente', () => {
    expect(
      shouldRetryQuery(0, new HttpError('No autorizado', { statusCode: 401 })),
    ).toBe(false)
    expect(
      shouldRetryQuery(0, new HttpError('No encontrado', { statusCode: 404 })),
    ).toBe(false)
  })

  it('reintenta una sola vez errores recuperables', () => {
    expect(shouldRetryQuery(0, new Error('Error de red'))).toBe(true)
    expect(shouldRetryQuery(1, new Error('Error de red'))).toBe(false)
  })
})
