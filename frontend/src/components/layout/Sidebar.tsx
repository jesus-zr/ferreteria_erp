import { Wrench, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'

import {
  canAccessNavigationItem,
  navigationSections,
} from '@/components/layout/navigation'
import type { AuthenticatedUser } from '@/features/auth/types/auth.types'
import { USER_ROLE_LABELS } from '@/features/auth/types/auth.types'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/cn'

interface SidebarProps {
  isCollapsed: boolean
  isMobileOpen: boolean
  onMobileClose: () => void
  user: AuthenticatedUser
}

export function Sidebar({
  isCollapsed,
  isMobileOpen,
  onMobileClose,
  user,
}: SidebarProps) {
  const sidebarRef = useRef<HTMLElement>(null)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const isInteractive = isDesktop || isMobileOpen

  useFocusTrap({
    containerRef: sidebarRef,
    enabled: isMobileOpen && !isDesktop,
    onEscape: onMobileClose,
  })

  useEffect(() => {
    if (!isMobileOpen || isDesktop) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isDesktop, isMobileOpen])

  const fullName = [user.nombres, user.apellidos].filter(Boolean).join(' ')

  return (
    <>
      {isMobileOpen ? (
        <button
          type="button"
          aria-label="Cerrar menú de navegación"
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      ) : null}

      <aside
        ref={sidebarRef}
        id="main-sidebar"
        aria-label={!isDesktop ? 'Menú de navegación' : undefined}
        aria-modal={!isDesktop && isMobileOpen ? true : undefined}
        inert={!isInteractive ? true : undefined}
        role={!isDesktop ? 'dialog' : undefined}
        tabIndex={-1}
        className={cn(
          'bg-brand-dark fixed inset-y-0 left-0 z-50 flex w-72 flex-col text-white transition-[width,transform] duration-200 motion-reduce:transition-none lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
          isCollapsed ? 'lg:w-20' : 'lg:w-64',
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10">
            <Wrench aria-hidden="true" className="size-5" />
          </div>
          <div className={cn('min-w-0', isCollapsed && 'lg:hidden')}>
            <p className="truncate text-sm font-bold tracking-wide">
              J&amp;P HUASCARÁN
            </p>
            <p className="truncate text-xs text-blue-200">
              Control de inventario
            </p>
          </div>
          <button
            type="button"
            onClick={onMobileClose}
            data-autofocus
            className="ml-auto flex size-9 items-center justify-center rounded-md text-blue-100 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white lg:hidden"
            aria-label="Cerrar menú"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <nav
          aria-label="Navegación principal"
          className="scrollbar-hidden flex-1 overflow-y-auto px-3 py-4"
        >
          {navigationSections.map((section) => {
            const permittedItems = section.items.filter((item) =>
              canAccessNavigationItem(item, user.rol),
            )

            if (permittedItems.length === 0) {
              return null
            }

            return (
              <div key={section.label} className="mb-5 last:mb-0">
                <p
                  className={cn(
                    'mb-2 px-3 text-[0.6875rem] font-semibold tracking-wider text-blue-300 uppercase',
                    isCollapsed && 'lg:sr-only',
                  )}
                >
                  {section.label}
                </p>
                <ul className="space-y-1">
                  {permittedItems.map((item) => {
                    const Icon = item.icon

                    return (
                      <li key={item.to}>
                        <NavLink
                          to={item.to}
                          onClick={onMobileClose}
                          title={isCollapsed ? item.label : undefined}
                          className={({ isActive }) =>
                            cn(
                              'flex min-h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-blue-100 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white',
                              isActive && 'bg-white/15 text-white',
                              isCollapsed && 'lg:justify-center',
                            )
                          }
                        >
                          <Icon
                            aria-hidden="true"
                            className="size-5 shrink-0"
                          />
                          <span
                            className={cn(
                              'truncate',
                              isCollapsed && 'lg:hidden',
                            )}
                          >
                            {item.label}
                          </span>
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <div
            className={cn(
              'flex items-center gap-3 rounded-md px-2 py-2',
              isCollapsed && 'lg:justify-center',
            )}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold">
              {user.nombres.charAt(0).toUpperCase()}
            </span>
            <div className={cn('min-w-0', isCollapsed && 'lg:hidden')}>
              <p className="truncate text-xs font-semibold" title={fullName}>
                {fullName}
              </p>
              <p className="truncate text-xs text-blue-200">
                {USER_ROLE_LABELS[user.rol]}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
