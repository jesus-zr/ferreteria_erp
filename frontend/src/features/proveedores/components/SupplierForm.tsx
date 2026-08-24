import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import {
  supplierFormSchema,
  type SupplierFormValues,
} from '@/features/proveedores/schemas/supplier.schema'
import type {
  Supplier,
  SupplierPayload,
} from '@/features/proveedores/types/supplier.types'

interface SupplierFormProps {
  isLoading: boolean
  isOpen: boolean
  onClose: () => void
  onSubmit: (payload: SupplierPayload) => void
  supplier: Supplier | null
}

const emptyValues: SupplierFormValues = {
  razonSocial: '',
  ruc: '',
  telefono: '',
  direccion: '',
  correo: '',
}

function nullableValue(value: string) {
  const trimmedValue = value.trim()
  return trimmedValue || null
}

export function SupplierForm({
  isLoading,
  isOpen,
  onClose,
  onSubmit,
  supplier,
}: SupplierFormProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!isOpen) return
    reset(
      supplier
        ? {
            razonSocial: supplier.razonSocial,
            ruc: supplier.ruc ?? '',
            telefono: supplier.telefono ?? '',
            direccion: supplier.direccion ?? '',
            correo: supplier.correo ?? '',
          }
        : emptyValues,
    )
  }, [isOpen, reset, supplier])

  const submitForm = (values: SupplierFormValues) => {
    onSubmit({
      razonSocial: values.razonSocial.trim(),
      ruc: nullableValue(values.ruc),
      telefono: nullableValue(values.telefono),
      direccion: nullableValue(values.direccion),
      correo: nullableValue(values.correo)?.toLowerCase() ?? null,
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={supplier ? 'Editar proveedor' : 'Nuevo proveedor'}
      description="Registra los datos comerciales y de contacto del proveedor."
    >
      <form onSubmit={handleSubmit(submitForm)} className="p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField
              htmlFor="supplier-name"
              label="Razón social"
              error={errors.razonSocial?.message}
            >
              <Input
                id="supplier-name"
                autoFocus
                maxLength={150}
                aria-invalid={Boolean(errors.razonSocial)}
                aria-describedby={
                  errors.razonSocial ? 'supplier-name-error' : undefined
                }
                {...register('razonSocial')}
              />
            </FormField>
          </div>
          <FormField
            htmlFor="supplier-ruc"
            label="RUC (opcional)"
            error={errors.ruc?.message}
          >
            <Input
              id="supplier-ruc"
              inputMode="numeric"
              maxLength={11}
              placeholder="11 dígitos"
              aria-invalid={Boolean(errors.ruc)}
              aria-describedby={errors.ruc ? 'supplier-ruc-error' : undefined}
              {...register('ruc')}
            />
          </FormField>
          <FormField
            htmlFor="supplier-phone"
            label="Teléfono (opcional)"
            error={errors.telefono?.message}
          >
            <Input
              id="supplier-phone"
              type="tel"
              maxLength={20}
              aria-invalid={Boolean(errors.telefono)}
              aria-describedby={
                errors.telefono ? 'supplier-phone-error' : undefined
              }
              {...register('telefono')}
            />
          </FormField>
          <div className="sm:col-span-2">
            <FormField
              htmlFor="supplier-email"
              label="Correo (opcional)"
              error={errors.correo?.message}
            >
              <Input
                id="supplier-email"
                type="email"
                maxLength={100}
                aria-invalid={Boolean(errors.correo)}
                aria-describedby={
                  errors.correo ? 'supplier-email-error' : undefined
                }
                {...register('correo')}
              />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField
              htmlFor="supplier-address"
              label="Dirección (opcional)"
              error={errors.direccion?.message}
            >
              <Textarea
                id="supplier-address"
                rows={3}
                aria-invalid={Boolean(errors.direccion)}
                {...register('direccion')}
              />
            </FormField>
          </div>
        </div>
        <div className="border-default -mx-5 mt-6 -mb-5 flex flex-col-reverse gap-3 border-t px-5 py-4 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isLoading}>
            {supplier ? 'Guardar cambios' : 'Crear proveedor'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
