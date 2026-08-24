import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { useEffect } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { ProductPicker } from '@/features/operaciones/components/ProductPicker'
import type { Product } from '@/features/productos/types/product.types'
import {
  outputFormSchema,
  type OutputFormValues,
} from '@/features/salidas/schemas/output.schema'
import type { CreateOutputPayload } from '@/features/salidas/types/output.types'
import {
  formatCurrency,
  formatCurrencyFromCents,
  formatInteger,
  parseMoneyToCents,
} from '@/utils/formatters'

interface OutputFormProps {
  isLoading: boolean
  isOpen: boolean
  onClose: () => void
  onSubmit: (payload: CreateOutputPayload) => void
}

const emptyValues: OutputFormValues = { detalles: [] }

export function OutputForm({
  isLoading,
  isOpen,
  onClose,
  onSubmit,
}: OutputFormProps) {
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<OutputFormValues>({
    resolver: zodResolver(outputFormSchema),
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
    return total + parseMoneyToCents(detail.precioVenta) * quantity
  }, 0)

  useEffect(() => {
    if (isOpen) reset(emptyValues)
  }, [isOpen, reset])

  const addProduct = (product: Product) => {
    if (
      fields.length >= 100 ||
      selectedIds.includes(product.idProducto) ||
      product.precioVenta === null ||
      product.stockActual <= 0
    ) {
      return
    }

    append({
      idProducto: product.idProducto,
      productCode: product.codigo,
      productName: product.nombre,
      stockActual: product.stockActual,
      precioCompra: product.precioCompra,
      precioVenta: product.precioVenta,
      cantidad: '1',
    })
  }

  const submitForm = (values: OutputFormValues) => {
    onSubmit({
      detalles: values.detalles.map((detail) => ({
        idProducto: detail.idProducto,
        cantidad: Number(detail.cantidad),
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
      title="Registrar salida"
      description="El backend comprobará el stock y utilizará el precio de venta vigente de cada producto."
    >
      <form onSubmit={handleSubmit(submitForm)} className="p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">Productos</h3>
            <p className="text-secondary mt-1 text-sm">
              Solo puedes agregar productos con stock y precio de venta.
            </p>
          </div>
          <span className="text-secondary text-sm">{fields.length}/100</span>
        </div>
        <ProductPicker
          mode="output"
          selectedIds={selectedIds}
          onSelect={addProduct}
        />
        {detailsError ? (
          <p role="alert" className="text-error mt-2 text-sm">
            {detailsError}
          </p>
        ) : null}

        <div className="mt-5 space-y-3">
          {fields.length === 0 ? (
            <div className="border-default bg-app rounded-lg border border-dashed p-6 text-center">
              <Plus
                aria-hidden="true"
                className="text-disabled mx-auto size-5"
              />
              <p className="text-secondary mt-2 text-sm">
                Aún no agregaste productos a la salida.
              </p>
            </div>
          ) : (
            fields.map((field, index) => {
              const quantity = details[index]?.cantidad ?? '0'
              const subtotal =
                parseMoneyToCents(field.precioVenta) *
                (/^\d+$/.test(quantity) ? Number(quantity) : 0)

              return (
                <div
                  key={field.id}
                  className="border-default grid gap-4 rounded-lg border p-4 md:grid-cols-[minmax(0,1fr)_150px_140px_130px_40px] md:items-start"
                >
                  <div className="min-w-0 md:pt-2">
                    <p className="truncate font-semibold">
                      {field.productName}
                    </p>
                    <p className="text-secondary mt-1 font-mono text-xs">
                      {field.productCode}
                    </p>
                  </div>
                  <div className="md:pt-2">
                    <p className="text-secondary text-xs">Precio vigente</p>
                    <p className="mt-2 font-semibold tabular-nums">
                      {formatCurrency(field.precioVenta)}
                    </p>
                  </div>
                  <FormField
                    htmlFor={`output-quantity-${field.id}`}
                    label="Cantidad"
                    error={errors.detalles?.[index]?.cantidad?.message}
                  >
                    <Input
                      id={`output-quantity-${field.id}`}
                      type="number"
                      min={1}
                      max={field.stockActual}
                      step={1}
                      inputMode="numeric"
                      aria-invalid={Boolean(errors.detalles?.[index]?.cantidad)}
                      aria-describedby={[
                        errors.detalles?.[index]?.cantidad
                          ? `output-quantity-${field.id}-error`
                          : '',
                        `output-quantity-${field.id}-hint`,
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      {...register(`detalles.${index}.cantidad`)}
                    />
                    <p
                      id={`output-quantity-${field.id}-hint`}
                      className="text-secondary mt-1 text-xs"
                    >
                      Disponible: {formatInteger(field.stockActual)}
                    </p>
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
          <div>
            <p className="text-secondary text-sm font-medium">Total estimado</p>
            <p className="text-secondary mt-1 text-xs">
              El total definitivo lo calcula el backend.
            </p>
          </div>
          <span className="text-lg font-bold tabular-nums">
            {formatCurrencyFromCents(estimatedTotalCents)}
          </span>
        </div>

        <div className="border-default -mx-5 mt-6 -mb-5 flex flex-col-reverse gap-3 border-t px-5 py-4 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Confirmar salida
          </Button>
        </div>
      </form>
    </Modal>
  )
}
