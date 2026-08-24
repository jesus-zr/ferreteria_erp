import { PackagePlus, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { SearchInput } from '@/components/ui/SearchInput'
import { useProducts } from '@/features/productos/hooks/useProducts'
import type { Product } from '@/features/productos/types/product.types'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { formatCurrency, formatInteger } from '@/utils/formatters'

interface ProductPickerProps {
  mode: 'entry' | 'output'
  onSelect: (product: Product) => void
  selectedIds: readonly number[]
}

export function ProductPicker({
  mode,
  onSelect,
  selectedIds,
}: ProductPickerProps) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search.trim())
  const query = useMemo(
    () => ({
      ...(debouncedSearch ? { buscar: debouncedSearch } : {}),
      estado: true,
      pagina: 1,
      limite: 10,
    }),
    [debouncedSearch],
  )
  const productsQuery = useProducts(query)
  const products = productsQuery.data?.items ?? []

  return (
    <div className="border-default rounded-lg border">
      <div className="border-default border-b p-4">
        <SearchInput
          label="Buscar producto para agregar"
          value={search}
          onChange={setSearch}
          placeholder="Busca por código o nombre…"
        />
      </div>
      <div className="max-h-64 overflow-y-auto p-2">
        {productsQuery.isPending ? (
          <div className="space-y-2 p-2" aria-label="Buscando productos">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : productsQuery.isError ? (
          <p className="text-error p-4 text-center text-sm">
            {productsQuery.error.message}
          </p>
        ) : products.length === 0 ? (
          <div className="text-secondary flex flex-col items-center gap-2 p-6 text-center text-sm">
            <SearchX aria-hidden="true" className="size-5" />
            No se encontraron productos activos.
          </div>
        ) : (
          <ul className="space-y-1">
            {products.map((product) => {
              const isSelected = selectedIds.includes(product.idProducto)
              const isUnavailableForOutput =
                mode === 'output' &&
                (product.stockActual <= 0 || product.precioVenta === null)
              const isDisabled = isSelected || isUnavailableForOutput

              return (
                <li key={product.idProducto}>
                  <button
                    type="button"
                    disabled={isDisabled}
                    onClick={() => {
                      onSelect(product)
                      setSearch('')
                    }}
                    className="hover:bg-app-secondary focus-visible:outline-interactive flex w-full items-center justify-between gap-4 rounded-md px-3 py-2.5 text-left focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {product.nombre}
                      </span>
                      <span className="text-secondary mt-0.5 block font-mono text-xs">
                        {product.codigo}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      {mode === 'output' ? (
                        <span className="text-right text-xs">
                          <span className="block font-semibold">
                            {formatInteger(product.stockActual)} disponibles
                          </span>
                          <span className="text-secondary">
                            {product.precioVenta
                              ? formatCurrency(product.precioVenta)
                              : 'Sin precio de venta'}
                          </span>
                        </span>
                      ) : product.precioCompra ? (
                        <span className="text-secondary text-xs">
                          Último: {formatCurrency(product.precioCompra)}
                        </span>
                      ) : null}
                      {isSelected ? (
                        <Badge variant="info">Agregado</Badge>
                      ) : isUnavailableForOutput ? (
                        <Badge variant="warning">No disponible</Badge>
                      ) : (
                        <PackagePlus
                          aria-hidden="true"
                          className="text-brand size-4"
                        />
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
