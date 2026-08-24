import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import {
  type ZoneFormValues,
  zoneFormSchema,
} from '@/features/almacen/schemas/warehouse.schema'
import type {
  WarehouseZone,
  ZonePayload,
} from '@/features/almacen/types/warehouse.types'

interface ZoneFormProps {
  isLoading: boolean
  isOpen: boolean
  onClose: () => void
  onSubmit: (payload: ZonePayload) => void
  zone: WarehouseZone | null
}

const emptyValues: ZoneFormValues = { nombre: '', descripcion: '' }

export function ZoneForm({
  isLoading,
  isOpen,
  onClose,
  onSubmit,
  zone,
}: ZoneFormProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<ZoneFormValues>({
    resolver: zodResolver(zoneFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!isOpen) return
    reset(
      zone
        ? { nombre: zone.nombre, descripcion: zone.descripcion ?? '' }
        : emptyValues,
    )
  }, [isOpen, reset, zone])

  const submitForm = (values: ZoneFormValues) => {
    const description = values.descripcion.trim()
    onSubmit({
      nombre: values.nombre.trim(),
      descripcion: description || null,
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={zone ? 'Editar zona' : 'Nueva zona'}
      description="Define las áreas físicas que organizan el almacén."
    >
      <form onSubmit={handleSubmit(submitForm)} className="p-5 sm:p-6">
        <div className="space-y-5">
          <FormField
            htmlFor="zone-name"
            label="Nombre"
            error={errors.nombre?.message}
          >
            <Input
              id="zone-name"
              autoFocus
              maxLength={50}
              placeholder="Ej. Herramientas manuales"
              aria-invalid={Boolean(errors.nombre)}
              aria-describedby={errors.nombre ? 'zone-name-error' : undefined}
              {...register('nombre')}
            />
          </FormField>
          <FormField
            htmlFor="zone-description"
            label="Descripción (opcional)"
            error={errors.descripcion?.message}
          >
            <Textarea
              id="zone-description"
              rows={4}
              aria-invalid={Boolean(errors.descripcion)}
              aria-describedby={
                errors.descripcion ? 'zone-description-error' : undefined
              }
              {...register('descripcion')}
            />
          </FormField>
        </div>
        <div className="border-default -mx-5 mt-6 -mb-5 flex flex-col-reverse gap-3 border-t px-5 py-4 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isLoading}>
            {zone ? 'Guardar cambios' : 'Crear zona'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
