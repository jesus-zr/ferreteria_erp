import { describe, expect, it } from 'vitest'

import {
  canAccessNavigationItem,
  navigationSections,
} from '@/components/layout/navigation'
import type { UserRole } from '@/features/auth/types/auth.types'

function visiblePaths(role: UserRole) {
  return navigationSections.flatMap((section) =>
    section.items
      .filter((item) => canAccessNavigationItem(item, role))
      .map((item) => item.to),
  )
}

describe('navegación por rol', () => {
  it('oculta proveedores, entradas y reportes para almacén o ventas según corresponda', () => {
    expect(visiblePaths('almacen')).not.toContain('/reportes')
    expect(visiblePaths('ventas')).not.toContain('/proveedores')
    expect(visiblePaths('ventas')).not.toContain('/entradas')
  })

  it('mantiene reportes para administrador y ventas', () => {
    expect(visiblePaths('administrador')).toContain('/reportes')
    expect(visiblePaths('ventas')).toContain('/reportes')
  })

  it('muestra usuarios solamente al administrador', () => {
    expect(visiblePaths('administrador')).toContain('/usuarios')
    expect(visiblePaths('almacen')).not.toContain('/usuarios')
    expect(visiblePaths('ventas')).not.toContain('/usuarios')
  })
})
