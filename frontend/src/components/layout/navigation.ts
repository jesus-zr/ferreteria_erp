import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BellRing,
  Boxes,
  ChartNoAxesCombined,
  History,
  LayoutDashboard,
  MapPin,
  Package,
  Settings,
  Tags,
  Truck,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import type { UserRole } from '@/features/auth/types/auth.types'

export interface NavigationItem {
  icon: LucideIcon
  label: string
  roles?: readonly UserRole[]
  to: string
}

export interface NavigationSection {
  items: readonly NavigationItem[]
  label: string
}

const inventoryRoles = [
  'administrador',
  'almacen',
] as const satisfies readonly UserRole[]

const reportRoles = [
  'administrador',
  'ventas',
] as const satisfies readonly UserRole[]

const administratorRoles = [
  'administrador',
] as const satisfies readonly UserRole[]

export const navigationSections: readonly NavigationSection[] = [
  {
    label: 'General',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Productos', to: '/productos', icon: Package },
      { label: 'Categorías', to: '/categorias', icon: Tags },
      {
        label: 'Proveedores',
        to: '/proveedores',
        icon: Truck,
        roles: inventoryRoles,
      },
    ],
  },
  {
    label: 'Almacén',
    items: [
      { label: 'Zonas', to: '/almacen/zonas', icon: Boxes },
      { label: 'Ubicaciones', to: '/almacen/ubicaciones', icon: MapPin },
    ],
  },
  {
    label: 'Operaciones',
    items: [
      {
        label: 'Entradas',
        to: '/entradas',
        icon: ArrowDownToLine,
        roles: inventoryRoles,
      },
      { label: 'Salidas', to: '/salidas', icon: ArrowUpFromLine },
      { label: 'Movimientos', to: '/movimientos', icon: History },
    ],
  },
  {
    label: 'Control',
    items: [
      { label: 'Alertas', to: '/alertas', icon: BellRing },
      {
        label: 'Reportes',
        to: '/reportes',
        icon: ChartNoAxesCombined,
        roles: reportRoles,
      },
      {
        label: 'Usuarios',
        to: '/usuarios',
        icon: Users,
        roles: administratorRoles,
      },
      { label: 'Configuración', to: '/configuracion', icon: Settings },
    ],
  },
]

export function canAccessNavigationItem(item: NavigationItem, role: UserRole) {
  return !item.roles || item.roles.includes(role)
}
