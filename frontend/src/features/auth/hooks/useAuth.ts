import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

import {
  getProfile,
  login as loginRequest,
} from '@/features/auth/services/auth.service'
import { useAuthStore } from '@/features/auth/store/auth.store'
import type { LoginCredentials } from '@/features/auth/types/auth.types'

export const authKeys = {
  all: ['auth'] as const,
  profile: (accessToken: string) =>
    [...authKeys.all, 'profile', accessToken] as const,
}

export function useAuth() {
  const queryClient = useQueryClient()
  const accessToken = useAuthStore((state) => state.accessToken)
  const user = useAuthStore((state) => state.user)
  const isInitialized = useAuthStore((state) => state.isInitialized)
  const setSession = useAuthStore((state) => state.setSession)
  const clearSession = useAuthStore((state) => state.clearSession)

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => loginRequest(credentials),
    onSuccess: (session) => {
      setSession(session)
      queryClient.setQueryData(
        authKeys.profile(session.accessToken),
        session.usuario,
      )
    },
  })

  const logout = () => {
    clearSession()
    queryClient.clear()
  }

  return {
    accessToken,
    user,
    isAuthenticated: Boolean(accessToken && user),
    isInitialized,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    resetLoginError: loginMutation.reset,
    logout,
  }
}

export function useAuthInitialization() {
  const accessToken = useAuthStore((state) => state.accessToken)
  const isInitialized = useAuthStore((state) => state.isInitialized)
  const setUser = useAuthStore((state) => state.setUser)
  const setInitialized = useAuthStore((state) => state.setInitialized)
  const clearSession = useAuthStore((state) => state.clearSession)

  const shouldValidate = Boolean(accessToken) && !isInitialized

  const profileQuery = useQuery({
    queryKey: authKeys.profile(accessToken ?? 'sin-token'),
    queryFn: getProfile,
    enabled: shouldValidate,
    retry: false,
  })

  useEffect(() => {
    if (isInitialized) {
      return
    }

    if (!accessToken) {
      clearSession()
      return
    }

    if (profileQuery.isSuccess) {
      setUser(profileQuery.data)
      setInitialized(true)
      return
    }

    if (profileQuery.isError) {
      clearSession()
    }
  }, [
    accessToken,
    clearSession,
    isInitialized,
    profileQuery.data,
    profileQuery.isError,
    profileQuery.isSuccess,
    setInitialized,
    setUser,
  ])

  return { isInitialized }
}
