import { HttpError } from '@/utils/http-error'

export function shouldRetryQuery(failureCount: number, error: unknown) {
  if (
    error instanceof HttpError &&
    error.statusCode !== undefined &&
    error.statusCode >= 400 &&
    error.statusCode < 500
  ) {
    return false
  }

  return failureCount < 1
}
