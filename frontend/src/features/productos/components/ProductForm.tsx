import { zodResolver } from '@hookform/resolvers/zod'
import { Info } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import type { WarehouseLocation } from '@/features/almacen/types/warehouse.types'
import type { Category } from '@/features/categorias/types/category.types'
import {
  productFormSchema,
  type ProductFormValues,
} from '@/features/productos/schemas/product.schema'
import type {
  Product,
  ProductWritePayload,
} from '@/features/productos/types/product.types'

export interface ProductFormPayload extends ProductWritePayload {
  stockInicial?: number
}

interface ProductFormProps {
  categories: Category[]
  isLoading: boolean
  isOpen: boolean
  locations: WarehouseLocation[]
  onClose: () => void
  onSubmit: (payload: ProductFormPayload) => void
  product: Product | null
}

const emptyValues: ProductFormValues = {
  codigo: '',
  nombre: '',
  descripcion: '',
  idCategoria: '',
  idUbicacion: '',
  stockMinimo: '10',
  stockInicial: '0',
  precioCompra: '',
  precioVenta: '',
}

function toMoney(value: string) {
  const normalizedValue = value.trim().replace(',', '.')
  return normalizedValue ? Number(normalizedValue) : null
}

function locationLabel(location: WarehouseLocation) {
  const details = [location.estante, location.nivel].filter(Boolean).join(' · ')
  return (
    [location.zona?.nombre, details].filter(Boolean).join(' — ') ||
    'Sin detalle'
  )
}

export function ProductForm({
  categories,
  isLoading,
  isOpen,
  locations,
  onClose,
  onSubmit,
  product,
}: ProductFormProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!isOpen) return
    reset(
      product
        ? {
            codigo: product.codigo,
            nombre: product.nombre,
            descripcion: product.descripcion ?? '',
            idCategoria: product.idCategoria?.toString() ?? '',
            idUbicacion: product.idUbicacion?.toString() ?? '',
            stockMinimo: product.stockMinimo.toString(),
            stockInicial: product.stockInicial.toString(),
            precioCompra: product.precioCompra ?? '',
            precioVenta: product.precioVenta ?? '',
          }
        : emptyValues,
    )
  }, [isOpen, product, reset])

  const submitForm = (values: ProductFormValues) => {
    const description = values.descripcion.trim()
    const payload: ProductFormPayload = {
      codigo: values.codigo.trim().toUpperCase(),
      nombre: values.nombre.trim(),
      descripcion: description || null,
      idCategoria: values.idCategoria ? Number(values.idCategoria) : null,
      idUbicacion: values.idUbicacion ? Number(values.idUbicacion) : null,
      stockMinimo: Number(values.stockMinimo),
      precioCompra: toMoney(values.precioCompra),
      precioVenta: toMoney(values.precioVenta),
    }

    if (!product) payload.stockInicial = Number(values.stockInicial)
    onSubmit(payload)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={product ? 'Editar producto' : 'Nuevo producto'}
      description="Los datos de stock actual se actualizan mediante entradas y salidas."
    >
      <form onSubmit={handleSubmit(submitForm)} className="p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            htmlFor="product-code"
            label="Código"
            error={errors.codigo?.message}
          >
            <Input
              id="product-code"
              autoFocus
              maxLength={30}
              placeholder="Ej. MAR-001"
              aria-invalid={Boolean(errors.codigo)}
              aria-describedby={
                errors.codigo ? 'product-code-error' : undefined
              }
              className="uppercase"
              {...register('codigo')}
            />
          </FormField>
          <FormField
            htmlFor="product-name"
            label="Nombre"
            error={errors.nombre?.message}
          >
            <Input
              id="product-name"
              maxLength={150}
              aria-invalid={Boolean(errors.nombre)}
              aria-describedby={
                errors.nombre ? 'product-name-error' : undefined
              }
              {...register('nombre')}
            />
          </FormField>
          <FormField
            htmlFor="product-category"
            label="Categoría (opcional)"
            error={errors.idCategoria?.message}
          >
            <Select
              id="product-category"
              aria-invalid={Boolean(errors.idCategoria)}
              aria-describedby={
                errors.idCategoria ? 'product-category-error' : undefined
              }
              {...register('idCategoria')}
            >
              <option value="">Sin categoría</option>
              {categories.map((category) => (
                <option key={category.idCategoria} value={category.idCategoria}>
                  {category.nombre}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            htmlFor="product-location"
            label="Ubicación (opcional)"
            error={errors.idUbicacion?.message}
          >
            <Select
              id="product-location"
              aria-invalid={Boolean(errors.idUbicacion)}
              aria-describedby={
                errors.idUbicacion ? 'product-location-error' : undefined
              }
              {...register('idUbicacion')}
            >
              <option value="">Sin ubicación</option>
              {locations.map((location) => (
                <option key={location.idUbicacion} value={location.idUbicacion}>
                  {locationLabel(location)}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="sm:col-span-2">
            <FormField
              htmlFor="product-description"
              label="Descripción (opcional)"
              error={errors.descripcion?.message}
            >
              <Textarea
                id="product-description"
                rows={3}
                aria-invalid={Boolean(errors.descripcion)}
                aria-describedby={
                  errors.descripcion ? 'product-description-error' : undefined
                }
                {...register('descripcion')}
              />
            </FormField>
          </div>
          <FormField
            htmlFor="product-min-stock"
            label="Stock mínimo"
            error={errors.stockMinimo?.message}
          >
            <Input
              id="product-min-stock"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              aria-invalid={Boolean(errors.stockMinimo)}
              aria-describedby={
                errors.stockMinimo ? 'product-min-stock-error' : undefined
              }
              {...register('stockMinimo')}
            />
          </FormField>
          {!product ? (
            <FormField
              htmlFor="product-initial-stock"
              label="Stock inicial"
              error={errors.stockInicial?.message}
            >
              <Input
                id="product-initial-stock"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                aria-invalid={Boolean(errors.stockInicial)}
                aria-describedby={
                  errors.stockInicial
                    ? 'product-initial-stock-error'
                    : undefined
                }
                {...register('stockInicial')}
              />
            </FormField>
          ) : (
            <div className="border-default bg-app-secondary flex items-center gap-3 rounded-md border px-4 py-3">
              <Info aria-hidden="true" className="text-info size-5 shrink-0" />
              <p className="text-secondary text-sm">
                Stock actual:{' '}
                <strong className="text-primary">{product.stockActual}</strong>.
                Se modifica mediante operaciones.
              </p>
            </div>
          )}
          <FormField
            htmlFor="product-purchase-price"
            label="Precio de compra (opcional)"
            error={errors.precioCompra?.message}
          >
            <div className="relative">
              <span className="text-secondary absolute top-1/2 left-3 -translate-y-1/2 text-sm">
                S/
              </span>
              <Input
                id="product-purchase-price"
                inputMode="decimal"
                placeholder="0.00"
                className="pl-9"
                aria-invalid={Boolean(errors.precioCompra)}
                aria-describedby={
                  errors.precioCompra
                    ? 'product-purchase-price-error'
                    : undefined
                }
                {...register('precioCompra')}
              />
            </div>
          </FormField>
          <FormField
            htmlFor="product-sale-price"
            label="Precio de venta (opcional)"
            error={errors.precioVenta?.message}
          >
            <div className="relative">
              <span className="text-secondary absolute top-1/2 left-3 -translate-y-1/2 text-sm">
                S/
              </span>
              <Input
                id="product-sale-price"
                inputMode="decimal"
                placeholder="0.00"
                className="pl-9"
                aria-invalid={Boolean(errors.precioVenta)}
                aria-describedby={
                  errors.precioVenta ? 'product-sale-price-error' : undefined
                }
                {...register('precioVenta')}
              />
            </div>
          </FormField>
        </div>
        <div className="border-default -mx-5 mt-6 -mb-5 flex flex-col-reverse gap-3 border-t px-5 py-4 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isLoading}>
            {product ? 'Guardar cambios' : 'Crear producto'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
