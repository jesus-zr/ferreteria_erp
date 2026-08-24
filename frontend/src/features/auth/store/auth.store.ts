import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type {
  AuthenticatedUser,
  LoginResponse,
} from '@/features/auth/types/auth.types'

interface AuthState {
  accessToken: string | null
  expiresAt: number | null
  user: AuthenticatedUser | null
  isInitialized: boolean
  setSession: (session: LoginResponse) => void
  setUser: (user: AuthenticatedUser) => void
  setInitialized: (isInitialized: boolean) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      expiresAt: null,
      user: null,
      isInitialized: false,
      setSession: (session) =>
        set({
          accessToken: session.accessToken,
          expiresAt: Date.now() + session.expiresIn * 1_000,
          user: session.usuario,
          isInitialized: true,
        }),
      setUser: (user) => set({ user }),
      setInitialized: (isInitialized) => set({ isInitialized }),
      clearSession: () =>
        set({
          accessToken: null,
          expiresAt: null,
          user: null,
          isInitialized: true,
        }),
    }),
    {
      name: 'ferreteria-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: ({ accessToken, expiresAt, user }) => ({
        accessToken,
        expiresAt,
        user,
      }),
    },
  ),
)
