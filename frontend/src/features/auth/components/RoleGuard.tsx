import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAuthStore } from '@/features/auth/store/auth.store'
import type { UserRole } from '@/features/auth/types/auth.types'

interface RoleGuardProps {
  allowedRoles: readonly UserRole[]
}

export function RoleGuard({ allowedRoles }: RoleGuardProps) {
  const location = useLocation()
  const accessToken = useAuthStore((state) => state.accessToken)
  const user = useAuthStore((state) => state.user)

  if (!accessToken || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!allowedRoles.includes(user.rol)) {
    return <Navigate to="/403" replace />
  }

  return <Outlet />
}
