import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { useEffect } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import {
  entryFormSchema,
  type EntryFormValues,
} from '@/features/entradas/schemas/entry.schema'
import type { CreateEntryPayload } from '@/features/entradas/types/entry.types'
import { ProductPicker } from '@/features/operaciones/components/ProductPicker'
import type { Product } from '@/features/productos/types/product.types'
import type { Supplier } from '@/features/proveedores/types/supplier.types'
import { formatCurrencyFromCents, parseMoneyToCents } from '@/utils/formatters'

interface EntryFormProps {
  isLoading: boolean
  isOpen: boolean
  onClose: () => void
  onSubmit: (payload: CreateEntryPayload) => void
  suppliers: Supplier[]
}

const emptyValues: EntryFormValues = {
  idProveedor: '',
  numeroFactura: '',
  detalles: [],
}

export function EntryForm({
  isLoading,
  isOpen,
  onClose,
  onSubmit,
  suppliers,
}: EntryFormProps) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<EntryFormValues>({
    resolver: zodResolver(entryFormSchema),
    defaultValues: emptyValues,
  })
  const { append, fields, remove } = useFieldArray({
    control,
    name: 'detalles',
  })
  const details = useWatch({ control, name: 'detalles' }) ?? []
  const selectedIds = details.map((detail) => detail.idProducto)
  const estimatedTotalCents = details.reduce((total, detail) => {
    const quantity = /^\d+$/.test(detail.cantidad) ? Number(detail.cantidad) : 0
    return total + parseMoneyToCents(detail.precioUnitario) * quantity
  }, 0)

  useEffect(() => {
    if (isOpen) reset(emptyValues)
  }, [isOpen, reset])

  const addProduct = (product: Product) => {
    if (fields.length >= 100 || selectedIds.includes(product.idProducto)) return
    append({
      idProducto: product.idProducto,
      productCode: product.codigo,
      productName: product.nombre,
      stockActual: product.stockActual,
      precioCompra: product.precioCompra,
      precioVenta: product.precioVenta,
      cantidad: '1',
      precioUnitario: product.precioCompra ?? '',
    })
  }

  const submitForm = (values: EntryFormValues) => {
    const invoice = values.numeroFactura.trim()
    onSubmit({
      idProveedor: values.idProveedor ? Number(values.idProveedor) : null,
      numeroFactura: invoice || null,
      detalles: values.detalles.map((detail) => ({
        idProducto: detail.idProducto,
        cantidad: Number(detail.cantidad),
        precioUnitario: Number(detail.precioUnitario.replace(',', '.')),
      })),
    })
  }

  const detailsError =
    typeof errors.detalles?.message === 'string'
      ? errors.detalles.message
      : undefined

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Registrar entrada"
      description="El backend actualizará stock, precio de compra, movimientos y alertas en una sola operación."
    >
      <form onSubmit={handleSubmit(submitForm)} className="p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            htmlFor="entry-supplier"
            label="Proveedor (opcional)"
            error={errors.idProveedor?.message}
          >
            <Select
              id="entry-supplier"
              autoFocus
              aria-invalid={Boolean(errors.idProveedor)}
              aria-describedby={
                errors.idProveedor ? 'entry-supplier-error' : undefined
              }
              {...register('idProveedor')}
            >
              <option value="">Sin proveedor</option>
              {suppliers.map((supplier) => (
                <option key={supplier.idProveedor} value={supplier.idProveedor}>
                  {supplier.razonSocial}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            htmlFor="entry-invoice"
            label="Número de factura (opcional)"
            error={errors.numeroFactura?.message}
          >
            <Input
              id="entry-invoice"
              maxLength={50}
              placeholder="Ej. F001-000001"
              aria-invalid={Boolean(errors.numeroFactura)}
              aria-describedby={
                errors.numeroFactura ? 'entry-invoice-error' : undefined
              }
              {...register('numeroFactura')}
            />
          </FormField>
        </div>

        <div className="mt-6">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">Productos</h3>
              <p className="text-secondary mt-1 text-sm">
                Busca y agrega hasta 100 productos distintos.
              </p>
            </div>
            <span className="text-secondary text-sm">{fields.length}/100</span>
          </div>
          <ProductPicker
            mode="entry"
            selectedIds={selectedIds}
            onSelect={addProduct}
          />
          {detailsError ? (
            <p role="alert" className="text-error mt-2 text-sm">
              {detailsError}
            </p>
          ) : null}
        </div>

        <div className="mt-5 space-y-3">
          {fields.length === 0 ? (
            <div className="border-default bg-app rounded-lg border border-dashed p-6 text-center">
              <Plus
                aria-hidden="true"
                className="text-disabled mx-auto size-5"
              />
              <p className="text-secondary mt-2 text-sm">
                Aún no agregaste productos a la entrada.
              </p>
            </div>
          ) : (
            fields.map((field, index) => {
              const quantity = details[index]?.cantidad ?? '0'
              const price = details[index]?.precioUnitario ?? '0'
              const subtotal =
                parseMoneyToCents(price) *
                (/^\d+$/.test(quantity) ? Number(quantity) : 0)

              return (
                <div
                  key={field.id}
                  className="border-default grid gap-4 rounded-lg border p-4 md:grid-cols-[minmax(0,1fr)_140px_170px_120px_40px] md:items-start"
                >
                  <div className="min-w-0 md:pt-2">
                    <p className="truncate font-semibold">
                      {field.productName}
                    </p>
                    <p className="text-secondary mt-1 font-mono text-xs">
                      {field.productCode}
                    </p>
                  </div>
                  <FormField
                    htmlFor={`entry-quantity-${field.id}`}
                    label="Cantidad"
                    error={errors.detalles?.[index]?.cantidad?.message}
                  >
                    <Input
                      id={`entry-quantity-${field.id}`}
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      aria-invalid={Boolean(errors.detalles?.[index]?.cantidad)}
                      aria-describedby={
                        errors.detalles?.[index]?.cantidad
                          ? `entry-quantity-${field.id}-error`
                          : undefined
                      }
                      {...register(`detalles.${index}.cantidad`)}
                    />
                  </FormField>
                  <FormField
                    htmlFor={`entry-price-${field.id}`}
                    label="Precio unitario"
                    error={errors.detalles?.[index]?.precioUnitario?.message}
                  >
                    <div className="relative">
                      <span className="text-secondary absolute top-1/2 left-3 -translate-y-1/2 text-sm">
                        S/
                      </span>
                      <Input
                        id={`entry-price-${field.id}`}
                        inputMode="decimal"
                        placeholder="0.00"
                        className="pl-9"
                        aria-invalid={Boolean(
                          errors.detalles?.[index]?.precioUnitario,
                        )}
                        aria-describedby={
                          errors.detalles?.[index]?.precioUnitario
                            ? `entry-price-${field.id}-error`
                            : undefined
                        }
                        {...register(`detalles.${index}.precioUnitario`)}
                      />
                    </div>
                  </FormField>
                  <div className="md:pt-2">
                    <p className="text-secondary text-xs">Subtotal</p>
                    <p className="mt-2 font-semibold tabular-nums">
                      {formatCurrencyFromCents(subtotal)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-secondary hover:bg-error-bg hover:text-error focus-visible:outline-interactive self-center rounded-md p-2 focus-visible:outline-2 md:mt-5"
                    aria-label={`Quitar ${field.productName}`}
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                  </button>
                </div>
              )
            })
          )}
        </div>

        <div className="border-default bg-app-secondary mt-5 flex items-center justify-between rounded-lg border px-4 py-3">
          <span className="text-secondary text-sm font-medium">
            Total estimado
          </span>
          <span className="text-lg font-bold tabular-nums">
            {formatCurrencyFromCents(estimatedTotalCents)}
          </span>
        </div>

        <div className="border-default -mx-5 mt-6 -mb-5 flex flex-col-reverse gap-3 border-t px-5 py-4 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Confirmar entrada
          </Button>
        </div>
      </form>
    </Modal>
  )
}
