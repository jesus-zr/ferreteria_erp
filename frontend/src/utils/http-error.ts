import axios from 'axios'
import { z } from 'zod'

const apiErrorSchema = z.object({
  statusCode: z.number(),
  message: z.union([z.string(), z.array(z.string())]),
  error: z.string().optional(),
})

export class HttpError extends Error {
  readonly statusCode: number | undefined
  readonly details: readonly string[]

  constructor(
    message: string,
    options?: {
      statusCode?: number | undefined
      details?: readonly string[] | undefined
    },
  ) {
    super(message)
    this.name = 'HttpError'
    this.statusCode = options?.statusCode
    this.details = options?.details ?? []
  }
}

export function normalizeHttpError(error: unknown): HttpError {
  if (error instanceof HttpError) {
    return error
  }

  if (!axios.isAxiosError(error)) {
    return new HttpError(
      'Ocurrió un error inesperado al procesar la solicitud.',
    )
  }

  const payload = apiErrorSchema.safeParse(error.response?.data)

  if (payload.success) {
    const messages = Array.isArray(payload.data.message)
      ? payload.data.message
      : [payload.data.message]

    return new HttpError(messages[0] ?? 'La API rechazó la solicitud.', {
      statusCode: payload.data.statusCode,
      details: messages,
    })
  }

  if (error.code === 'ERR_NETWORK') {
    return new HttpError(
      'No fue posible conectar con el backend. Verifica que esté iniciado y que CORS permita este origen.',
    )
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return new HttpError(
      'El backend tardó demasiado en responder. Intenta nuevamente.',
    )
  }

  return new HttpError(
    error.message || 'No fue posible completar la solicitud.',
    {
      statusCode: error.response?.status,
    },
  )
}
