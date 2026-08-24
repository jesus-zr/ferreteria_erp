import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import { getRouteMeta } from '@/app/router/route-meta'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { useAuthStore } from '@/features/auth/store/auth.store'

export function AuthenticatedLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const user = useAuthStore((state) => state.user)
  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), [])
  const routeTitle = getRouteMeta(location.pathname).title

  useEffect(() => {
    mainRef.current?.focus()
  }, [location.pathname])

  if (!user) {
    return null
  }

  return (
    <div className="bg-app text-primary flex min-h-screen">
      <a
        href="#main-content"
        className="bg-interactive fixed top-2 left-2 z-[60] -translate-y-20 rounded-md px-4 py-2 text-sm font-semibold text-white focus:translate-y-0"
      >
        Saltar al contenido
      </a>
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileMenuOpen}
        onMobileClose={closeMobileMenu}
        user={user}
      />
      <div className="min-w-0 flex-1">
        <span className="sr-only" aria-live="polite">
          {routeTitle}
        </span>
        <Header
          isMobileMenuOpen={isMobileMenuOpen}
          isSidebarCollapsed={isSidebarCollapsed}
          onMobileMenuOpen={() => setIsMobileMenuOpen(true)}
          onSidebarToggle={() => setIsSidebarCollapsed((current) => !current)}
        />
        <main
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          className="px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
        >
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
