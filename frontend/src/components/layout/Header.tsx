import { Bell, LogOut, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { getRouteMeta } from '@/app/router/route-meta'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { USER_ROLE_LABELS } from '@/features/auth/types/auth.types'
import { useDashboard } from '@/features/dashboard/hooks/useDashboard'
import { formatInteger } from '@/utils/formatters'

interface HeaderProps {
  isMobileMenuOpen: boolean
  isSidebarCollapsed: boolean
  onMobileMenuOpen: () => void
  onSidebarToggle: () => void
}

export function Header({
  isMobileMenuOpen,
  isSidebarCollapsed,
  onMobileMenuOpen,
  onSidebarToggle,
}: HeaderProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const dashboardQuery = useDashboard()
  const routeMeta = getRouteMeta(location.pathname)
  const alertCount = dashboardQuery.data?.alertasPendientes

  if (!user) {
    return null
  }

  const fullName = [user.nombres, user.apellidos].filter(Boolean).join(' ')

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="border-default bg-surface/95 sticky top-0 z-30 border-b backdrop-blur-sm">
      <div className="flex min-h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMobileMenuOpen}
          aria-controls="main-sidebar"
          aria-expanded={isMobileMenuOpen}
          aria-label="Abrir menú de navegación"
          className="text-secondary hover:bg-app-secondary hover:text-primary focus-visible:outline-interactive flex size-10 shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 lg:hidden"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
        <button
          type="button"
          onClick={onSidebarToggle}
          aria-controls="main-sidebar"
          aria-label={
            isSidebarCollapsed
              ? 'Expandir menú lateral'
              : 'Contraer menú lateral'
          }
          className="text-secondary hover:bg-app-secondary hover:text-primary focus-visible:outline-interactive hidden size-10 shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 lg:flex"
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen aria-hidden="true" className="size-5" />
          ) : (
            <PanelLeftClose aria-hidden="true" className="size-5" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold sm:text-base">
            {routeMeta.title}
          </p>
          <div className="mt-0.5 hidden sm:block">
            <Breadcrumbs items={routeMeta.breadcrumbs} />
          </div>
        </div>

        <Link
          to="/alertas"
          aria-label={
            alertCount === undefined
              ? 'Consultar alertas'
              : `${formatInteger(alertCount)} alertas pendientes`
          }
          className="text-secondary hover:bg-app-secondary hover:text-primary focus-visible:outline-interactive relative flex size-10 shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <Bell aria-hidden="true" className="size-5" />
          {alertCount !== undefined && alertCount > 0 ? (
            <span className="bg-error absolute top-0.5 right-0.5 flex min-w-4 items-center justify-center rounded-full px-1 text-[0.625rem] leading-4 font-bold text-white">
              {alertCount > 99 ? '99+' : alertCount}
            </span>
          ) : null}
        </Link>

        <div className="border-default hidden min-w-0 items-center gap-3 border-l pl-4 sm:flex">
          <span className="bg-brand-light text-brand flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold">
            {user.nombres.charAt(0).toUpperCase()}
          </span>
          <div className="hidden min-w-0 md:block">
            <p
              className="max-w-40 truncate text-xs font-semibold"
              title={fullName}
            >
              {fullName}
            </p>
            <p className="text-secondary text-xs">
              {USER_ROLE_LABELS[user.rol]}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          className="text-secondary hover:bg-error-bg hover:text-error focus-visible:outline-error flex size-10 shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <LogOut aria-hidden="true" className="size-5" />
        </button>
      </div>
    </header>
  )
}
