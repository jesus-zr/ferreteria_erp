import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import { FullScreenLoader } from '@/components/feedback/FullScreenLoader'
import { RouteErrorPage } from '@/components/feedback/RouteErrorPage'
import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { RoleGuard } from '@/features/auth/components/RoleGuard'
import { useAuthStore } from '@/features/auth/store/auth.store'
import type { UserRole } from '@/features/auth/types/auth.types'
import { DashboardSkeleton } from '@/features/dashboard/components/DashboardSkeleton'

const LoginPage = lazy(async () => {
  const module = await import('@/features/auth/pages/Login.page')
  return { default: module.LoginPage }
})

const DashboardPage = lazy(async () => {
  const module = await import('@/features/dashboard/pages/Dashboard.page')
  return { default: module.DashboardPage }
})

const ProductsPage = lazy(async () => {
  const module = await import('@/features/productos/pages/Products.page')
  return { default: module.ProductsPage }
})

const CategoriesPage = lazy(async () => {
  const module = await import('@/features/categorias/pages/Categories.page')
  return { default: module.CategoriesPage }
})

const ZonesPage = lazy(async () => {
  const module = await import('@/features/almacen/pages/Zones.page')
  return { default: module.ZonesPage }
})

const LocationsPage = lazy(async () => {
  const module = await import('@/features/almacen/pages/Locations.page')
  return { default: module.LocationsPage }
})

const SuppliersPage = lazy(async () => {
  const module = await import('@/features/proveedores/pages/Suppliers.page')
  return { default: module.SuppliersPage }
})

const EntriesPage = lazy(async () => {
  const module = await import('@/features/entradas/pages/Entries.page')
  return { default: module.EntriesPage }
})

const OutputsPage = lazy(async () => {
  const module = await import('@/features/salidas/pages/Outputs.page')
  return { default: module.OutputsPage }
})

const MovementsPage = lazy(async () => {
  const module = await import('@/features/movimientos/pages/Movements.page')
  return { default: module.MovementsPage }
})

const AlertsPage = lazy(async () => {
  const module = await import('@/features/alertas/pages/Alerts.page')
  return { default: module.AlertsPage }
})

const ReportsPage = lazy(async () => {
  const module = await import('@/features/reportes/pages/Reports.page')
  return { default: module.ReportsPage }
})

const ConfigurationPage = lazy(async () => {
  const module =
    await import('@/features/configuracion/pages/Configuration.page')
  return { default: module.ConfigurationPage }
})

const UsersPage = lazy(async () => {
  const module = await import('@/features/usuarios/pages/Users.page')
  return { default: module.UsersPage }
})

const administratorRoles = [
  'administrador',
] as const satisfies readonly UserRole[]

const inventoryRoles = [
  'administrador',
  'almacen',
] as const satisfies readonly UserRole[]

const reportRoles = [
  'administrador',
  'ventas',
] as const satisfies readonly UserRole[]

function RootRedirect() {
  const accessToken = useAuthStore((state) => state.accessToken)
  const user = useAuthStore((state) => state.user)

  return <Navigate to={accessToken && user ? '/dashboard' : '/login'} replace />
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route
        path="/login"
        element={
          <Suspense fallback={<FullScreenLoader message="Cargando acceso…" />}>
            <LoginPage />
          </Suspense>
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedLayout />}>
          <Route
            path="/dashboard"
            element={
              <Suspense fallback={<DashboardSkeleton />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route
            path="/productos"
            element={
              <Suspense
                fallback={<FullScreenLoader message="Cargando productos…" />}
              >
                <ProductsPage />
              </Suspense>
            }
          />
          <Route
            path="/categorias"
            element={
              <Suspense
                fallback={<FullScreenLoader message="Cargando categorías…" />}
              >
                <CategoriesPage />
              </Suspense>
            }
          />
          <Route
            path="/almacen/zonas"
            element={
              <Suspense
                fallback={<FullScreenLoader message="Cargando zonas…" />}
              >
                <ZonesPage />
              </Suspense>
            }
          />
          <Route
            path="/almacen/ubicaciones"
            element={
              <Suspense
                fallback={<FullScreenLoader message="Cargando ubicaciones…" />}
              >
                <LocationsPage />
              </Suspense>
            }
          />
          <Route
            path="/salidas"
            element={
              <Suspense
                fallback={<FullScreenLoader message="Cargando salidas…" />}
              >
                <OutputsPage />
              </Suspense>
            }
          />
          <Route
            path="/movimientos"
            element={
              <Suspense
                fallback={<FullScreenLoader message="Cargando movimientos…" />}
              >
                <MovementsPage />
              </Suspense>
            }
          />
          <Route
            path="/alertas"
            element={
              <Suspense
                fallback={<FullScreenLoader message="Cargando alertas…" />}
              >
                <AlertsPage />
              </Suspense>
            }
          />
          <Route
            path="/configuracion"
            element={
              <Suspense
                fallback={
                  <FullScreenLoader message="Cargando configuración…" />
                }
              >
                <ConfigurationPage />
              </Suspense>
            }
          />

          <Route element={<RoleGuard allowedRoles={reportRoles} />}>
            <Route
              path="/reportes"
              element={
                <Suspense
                  fallback={<FullScreenLoader message="Cargando reportes…" />}
                >
                  <ReportsPage />
                </Suspense>
              }
            />
          </Route>

          <Route element={<RoleGuard allowedRoles={administratorRoles} />}>
            <Route
              path="/usuarios"
              element={
                <Suspense
                  fallback={<FullScreenLoader message="Cargando usuarios…" />}
                >
                  <UsersPage />
                </Suspense>
              }
            />
          </Route>

          <Route element={<RoleGuard allowedRoles={inventoryRoles} />}>
            <Route
              path="/proveedores"
              element={
                <Suspense
                  fallback={
                    <FullScreenLoader message="Cargando proveedores…" />
                  }
                >
                  <SuppliersPage />
                </Suspense>
              }
            />
            <Route
              path="/entradas"
              element={
                <Suspense
                  fallback={<FullScreenLoader message="Cargando entradas…" />}
                >
                  <EntriesPage />
                </Suspense>
              }
            />
          </Route>
        </Route>
      </Route>

      <Route path="/403" element={<RouteErrorPage code="403" />} />
      <Route path="/404" element={<RouteErrorPage code="404" />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  )
}
