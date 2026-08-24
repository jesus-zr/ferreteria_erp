import {
  Archive,
  Pencil,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { Select } from '@/components/ui/Select'
import { useLocations } from '@/features/almacen/hooks/useWarehouse'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { useCategories } from '@/features/categorias/hooks/useCategories'
import {
  ProductForm,
  type ProductFormPayload,
} from '@/features/productos/components/ProductForm'
import { StockStatusBadge } from '@/features/productos/components/StockStatusBadge'
import {
  useCreateProduct,
  useDeactivateProduct,
  useProducts,
  useReactivateProduct,
  useUpdateProduct,
} from '@/features/productos/hooks/useProducts'
import type {
  Product,
  ProductQuery,
} from '@/features/productos/types/product.types'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { formatCurrency, formatInteger } from '@/utils/formatters'

type AvailabilityFilter = 'active' | 'low' | 'inactive'

interface ProductAction {
  product: Product
  type: 'deactivate' | 'reactivate'
}

const PAGE_SIZE = 20

function locationLabel(product: Product) {
  if (!product.ubicacion) return 'Sin ubicación'
  const details = [product.ubicacion.estante, product.ubicacion.nivel]
    .filter(Boolean)
    .join(' · ')
  return (
    [product.ubicacion.zona?.nombre, details].filter(Boolean).join(' — ') ||
    'Sin detalle'
  )
}

export function ProductsPage() {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [locationId, setLocationId] = useState('')
  const [availability, setAvailability] = useState<AvailabilityFilter>('active')
  const [page, setPage] = useState(1)
  const [formState, setFormState] = useState<
    { isOpen: true; product: Product | null } | { isOpen: false }
  >({ isOpen: false })
  const [productAction, setProductAction] = useState<ProductAction | null>(null)

  const role = useAuthStore((state) => state.user?.rol)
  const canWrite = role === 'administrador' || role === 'almacen'
  const canChangeStatus = role === 'administrador'
  const debouncedSearch = useDebouncedValue(search.trim())

  const query = useMemo<ProductQuery>(
    () => ({
      ...(debouncedSearch ? { buscar: debouncedSearch } : {}),
      ...(categoryId ? { idCategoria: Number(categoryId) } : {}),
      ...(locationId ? { idUbicacion: Number(locationId) } : {}),
      estado: availability !== 'inactive',
      ...(availability === 'low' ? { stockBajo: true } : {}),
      pagina: page,
      limite: PAGE_SIZE,
    }),
    [availability, categoryId, debouncedSearch, locationId, page],
  )

  const productsQuery = useProducts(query)
  const categoriesQuery = useCategories()
  const locationsQuery = useLocations()
  const createMutation = useCreateProduct()
  const updateMutation = useUpdateProduct()
  const deactivateMutation = useDeactivateProduct()
  const reactivateMutation = useReactivateProduct()

  const closeForm = () => setFormState({ isOpen: false })
  const resetPageAnd = (callback: () => void) => {
    setPage(1)
    callback()
  }

  const submitProduct = (payload: ProductFormPayload) => {
    if (!formState.isOpen) return

    const options = {
      onSuccess: () => {
        toast.success(
          formState.product
            ? 'Producto actualizado correctamente.'
            : 'Producto creado correctamente.',
        )
        closeForm()
      },
      onError: (error: Error) => toast.error(error.message),
    }

    if (formState.product) {
      updateMutation.mutate(
        {
          idProduct: formState.product.idProducto,
          payload,
        },
        options,
      )
      return
    }

    createMutation.mutate(
      { ...payload, stockInicial: payload.stockInicial ?? 0 },
      options,
    )
  }

  const confirmStatusChange = () => {
    if (!productAction) return
    const options = {
      onSuccess: () => {
        toast.success(
          productAction.type === 'deactivate'
            ? 'Producto desactivado correctamente.'
            : 'Producto reactivado correctamente.',
        )
        setProductAction(null)
      },
      onError: (error: Error) => toast.error(error.message),
    }

    if (productAction.type === 'deactivate') {
      deactivateMutation.mutate(productAction.product.idProducto, options)
    } else {
      reactivateMutation.mutate(productAction.product.idProducto, options)
    }
  }

  const products = productsQuery.data?.items ?? []
  const categories = categoriesQuery.data ?? []
  const locations = locationsQuery.data ?? []
  const formIsLoading = createMutation.isPending || updateMutation.isPending
  const statusIsLoading =
    deactivateMutation.isPending || reactivateMutation.isPending

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inventario"
        title="Productos"
        description="Consulta existencias, precios y ubicación física del catálogo."
        actions={
          canWrite ? (
            <Button
              onClick={() => setFormState({ isOpen: true, product: null })}
            >
              <Plus aria-hidden="true" className="size-4" />
              Nuevo producto
            </Button>
          ) : undefined
        }
      />

      <Card className="overflow-hidden">
        <div className="border-default border-b p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <SlidersHorizontal
              aria-hidden="true"
              className="text-brand size-4"
            />
            <h2 className="text-sm font-semibold">Filtros</h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <SearchInput
              label="Buscar productos"
              value={search}
              onChange={(value) => resetPageAnd(() => setSearch(value))}
              placeholder="Código o nombre…"
            />
            <Select
              aria-label="Filtrar por categoría"
              value={categoryId}
              onChange={(event) =>
                resetPageAnd(() => setCategoryId(event.target.value))
              }
            >
              <option value="">Todas las categorías</option>
              {categories.map((category) => (
                <option key={category.idCategoria} value={category.idCategoria}>
                  {category.nombre}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filtrar por ubicación"
              value={locationId}
              onChange={(event) =>
                resetPageAnd(() => setLocationId(event.target.value))
              }
            >
              <option value="">Todas las ubicaciones</option>
              {locations.map((location) => (
                <option key={location.idUbicacion} value={location.idUbicacion}>
                  {[location.zona?.nombre, location.estante, location.nivel]
                    .filter(Boolean)
                    .join(' · ') || 'Sin detalle'}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filtrar por disponibilidad"
              value={availability}
              onChange={(event) =>
                resetPageAnd(() =>
                  setAvailability(event.target.value as AvailabilityFilter),
                )
              }
            >
              <option value="active">Productos activos</option>
              <option value="low">Stock bajo o agotado</option>
              <option value="inactive">Productos inactivos</option>
            </Select>
          </div>
        </div>

        {productsQuery.isPending ? (
          <div className="space-y-3 p-5" aria-label="Cargando productos">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : productsQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description={productsQuery.error.message}
              onRetry={() => void productsQuery.refetch()}
            />
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            title="No se encontraron productos"
            description="No hay registros que coincidan con los filtros seleccionados."
          />
        ) : (
          <>
            <div
              role="region"
              aria-label="Tabla de productos"
              tabIndex={0}
              className="focus-visible:outline-interactive overflow-x-auto transition-opacity focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              aria-busy={productsQuery.isFetching}
            >
              <table className="w-full min-w-[1080px] text-left text-sm">
                <thead className="bg-app-secondary text-secondary">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Producto
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Categoría
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Ubicación
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Stock
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Compra
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Venta
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Estado
                    </th>
                    {canWrite || canChangeStatus ? (
                      <th
                        scope="col"
                        className="px-5 py-3 text-right font-semibold"
                      >
                        Acciones
                      </th>
                    ) : null}
                  </tr>
                </thead>
                <tbody className="divide-default divide-y">
                  {products.map((product) => (
                    <tr key={product.idProducto} className="hover:bg-app/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold">{product.nombre}</p>
                        <p className="text-secondary mt-1 font-mono text-xs">
                          {product.codigo}
                        </p>
                      </td>
                      <td className="text-secondary px-5 py-4">
                        {product.categoria?.nombre ?? 'Sin categoría'}
                      </td>
                      <td className="text-secondary max-w-52 px-5 py-4">
                        {locationLabel(product)}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold">
                          {formatInteger(product.stockActual)}
                        </p>
                        <p className="text-secondary mt-1 text-xs">
                          Mín. {formatInteger(product.stockMinimo)}
                        </p>
                      </td>
                      <td className="px-5 py-4 tabular-nums">
                        {product.precioCompra
                          ? formatCurrency(product.precioCompra)
                          : '—'}
                      </td>
                      <td className="px-5 py-4 font-medium tabular-nums">
                        {product.precioVenta
                          ? formatCurrency(product.precioVenta)
                          : '—'}
                      </td>
                      <td className="px-5 py-4">
                        {product.estado ? (
                          <StockStatusBadge status={product.estadoStock} />
                        ) : (
                          <Badge>Inactivo</Badge>
                        )}
                      </td>
                      {canWrite || canChangeStatus ? (
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-1">
                            {canWrite ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setFormState({ isOpen: true, product })
                                }
                                className="text-secondary hover:bg-app-secondary hover:text-brand focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2"
                                aria-label={`Editar ${product.nombre}`}
                              >
                                <Pencil aria-hidden="true" className="size-4" />
                              </button>
                            ) : null}
                            {canChangeStatus ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setProductAction({
                                    product,
                                    type: product.estado
                                      ? 'deactivate'
                                      : 'reactivate',
                                  })
                                }
                                className="text-secondary hover:bg-app-secondary hover:text-primary focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2"
                                aria-label={`${product.estado ? 'Desactivar' : 'Reactivar'} ${product.nombre}`}
                              >
                                {product.estado ? (
                                  <Archive
                                    aria-hidden="true"
                                    className="size-4"
                                  />
                                ) : (
                                  <RotateCcw
                                    aria-hidden="true"
                                    className="size-4"
                                  />
                                )}
                              </button>
                            ) : null}
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={productsQuery.data?.pagina ?? page}
              totalPages={productsQuery.data?.totalPaginas ?? 0}
              totalItems={productsQuery.data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <ProductForm
        isOpen={formState.isOpen}
        product={formState.isOpen ? formState.product : null}
        categories={categories}
        locations={locations}
        isLoading={formIsLoading}
        onClose={closeForm}
        onSubmit={submitProduct}
      />
      <ConfirmDialog
        isOpen={Boolean(productAction)}
        onClose={() => setProductAction(null)}
        onConfirm={confirmStatusChange}
        isLoading={statusIsLoading}
        title={
          productAction?.type === 'reactivate'
            ? 'Reactivar producto'
            : 'Desactivar producto'
        }
        description={
          productAction?.type === 'reactivate'
            ? `“${productAction.product.nombre}” volverá a aparecer entre los productos activos.`
            : `“${productAction?.product.nombre ?? ''}” dejará de aparecer en el catálogo activo. Podrás reactivarlo posteriormente.`
        }
        confirmLabel={
          productAction?.type === 'reactivate'
            ? 'Reactivar producto'
            : 'Desactivar producto'
        }
        variant={productAction?.type === 'reactivate' ? 'primary' : 'danger'}
      />
    </div>
  )
}
