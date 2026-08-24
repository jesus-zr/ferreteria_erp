interface BreadcrumbMeta {
  label: string
  to?: string
}

interface RouteMeta {
  breadcrumbs: readonly BreadcrumbMeta[]
  title: string
}

const routeMeta: Record<string, RouteMeta> = {
  '/dashboard': {
    title: 'Dashboard',
    breadcrumbs: [{ label: 'Dashboard' }],
  },
  '/productos': {
    title: 'Productos',
    breadcrumbs: [
      { label: 'Inicio', to: '/dashboard' },
      { label: 'Productos' },
    ],
  },
  '/categorias': {
    title: 'Categorías',
    breadcrumbs: [
      { label: 'Inicio', to: '/dashboard' },
      { label: 'Categorías' },
    ],
  },
  '/proveedores': {
    title: 'Proveedores',
    breadcrumbs: [
      { label: 'Inicio', to: '/dashboard' },
      { label: 'Proveedores' },
    ],
  },
  '/almacen/zonas': {
    title: 'Zonas de almacén',
    breadcrumbs: [
      { label: 'Inicio', to: '/dashboard' },
      { label: 'Almacén' },
      { label: 'Zonas' },
    ],
  },
  '/almacen/ubicaciones': {
    title: 'Ubicaciones',
    breadcrumbs: [
      { label: 'Inicio', to: '/dashboard' },
      { label: 'Almacén' },
      { label: 'Ubicaciones' },
    ],
  },
  '/entradas': {
    title: 'Entradas',
    breadcrumbs: [{ label: 'Inicio', to: '/dashboard' }, { label: 'Entradas' }],
  },
  '/salidas': {
    title: 'Salidas',
    breadcrumbs: [{ label: 'Inicio', to: '/dashboard' }, { label: 'Salidas' }],
  },
  '/movimientos': {
    title: 'Movimientos',
    breadcrumbs: [
      { label: 'Inicio', to: '/dashboard' },
      { label: 'Movimientos' },
    ],
  },
  '/alertas': {
    title: 'Alertas',
    breadcrumbs: [{ label: 'Inicio', to: '/dashboard' }, { label: 'Alertas' }],
  },
  '/reportes': {
    title: 'Reportes',
    breadcrumbs: [{ label: 'Inicio', to: '/dashboard' }, { label: 'Reportes' }],
  },
  '/usuarios': {
    title: 'Usuarios',
    breadcrumbs: [{ label: 'Inicio', to: '/dashboard' }, { label: 'Usuarios' }],
  },
  '/configuracion': {
    title: 'Configuración',
    breadcrumbs: [
      { label: 'Inicio', to: '/dashboard' },
      { label: 'Configuración' },
    ],
  },
}

const fallbackMeta: RouteMeta = {
  title: 'Sistema de inventario',
  breadcrumbs: [{ label: 'Inicio', to: '/dashboard' }],
}

export function getRouteMeta(pathname: string) {
  return routeMeta[pathname] ?? fallbackMeta
}
