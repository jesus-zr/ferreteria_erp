export interface ApiErrorPayload {
  statusCode: number
  message: string | string[]
  error?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  pagina: number
  limite: number
  totalPaginas: number
}
