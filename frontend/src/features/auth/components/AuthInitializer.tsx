import type { ReactNode } from 'react'

import { FullScreenLoader } from '@/components/feedback/FullScreenLoader'
import { useAuthInitialization } from '@/features/auth/hooks/useAuth'

interface AuthInitializerProps {
  children: ReactNode
}

export function AuthInitializer({ children }: AuthInitializerProps) {
  const { isInitialized } = useAuthInitialization()

  if (!isInitialized) {
    return <FullScreenLoader message="Validando tu sesión…" />
  }

  return children
}
