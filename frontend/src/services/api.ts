import axios from 'axios'

import { ENV } from '@/app/config/env'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { normalizeHttpError } from '@/utils/http-error'

export const api = axios.create({
  baseURL: ENV.apiUrl,
  headers: {
    Accept: 'application/json',
  },
  timeout: 10_000,
})

api.interceptors.request.use((config) => {
  const accessToken = useAuthStore.getState().accessToken

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const isLoginRequest = error.config?.url?.endsWith('/auth/login') ?? false
      const hasSession = Boolean(useAuthStore.getState().accessToken)

      if (error.response?.status === 401 && hasSession && !isLoginRequest) {
        useAuthStore.getState().clearSession()
      }
    }

    return Promise.reject(normalizeHttpError(error))
  },
)
