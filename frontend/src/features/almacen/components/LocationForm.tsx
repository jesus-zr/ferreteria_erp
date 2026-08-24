import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import {
  locationFormSchema,
  type LocationFormValues,
} from '@/features/almacen/schemas/warehouse.schema'
import type {
  LocationPayload,
  WarehouseLocation,
  WarehouseZone,
} from '@/features/almacen/types/warehouse.types'

interface LocationFormProps {
  isLoading: boolean
  isOpen: boolean
  location: WarehouseLocation | null
  onClose: () => void
  onSubmit: (payload: LocationPayload) => void
  zones: WarehouseZone[]
}

const emptyValues: LocationFormValues = {
  idZona: '',
  estante: '',
  nivel: '',
}

export function LocationForm({
  isLoading,
  isOpen,
  location,
  onClose,
  onSubmit,
  zones,
}: LocationFormProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<LocationFormValues>({
    resolver: zodResolver(locationFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!isOpen) return
    reset(
      location
        ? {
            idZona: location.idZona?.toString() ?? '',
            estante: location.estante ?? '',
            nivel: location.nivel ?? '',
          }
        : emptyValues,
    )
  }, [isOpen, location, reset])

  const submitForm = (values: LocationFormValues) => {
    const shelf = values.estante.trim()
    const level = values.nivel.trim()
    onSubmit({
      idZona: Number(values.idZona),
      estante: shelf || null,
      nivel: level || null,
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={location ? 'Editar ubicación' : 'Nueva ubicación'}
      description="Asocia un estante y nivel a una zona del almacén."
    >
      <form onSubmit={handleSubmit(submitForm)} className="p-5 sm:p-6">
        <div className="space-y-5">
          <FormField
            htmlFor="location-zone"
            label="Zona"
            error={errors.idZona?.message}
          >
            <Select
              id="location-zone"
              autoFocus
              aria-invalid={Boolean(errors.idZona)}
              aria-describedby={
                errors.idZona ? 'location-zone-error' : undefined
              }
              {...register('idZona')}
            >
              <option value="">Selecciona una zona</option>
              {zones.map((zone) => (
                <option key={zone.idZona} value={zone.idZona}>
                  {zone.nombre}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              htmlFor="location-shelf"
              label="Estante (opcional)"
              error={errors.estante?.message}
            >
              <Input
                id="location-shelf"
                maxLength={20}
                placeholder="Ej. E-04"
                aria-invalid={Boolean(errors.estante)}
                aria-describedby={
                  errors.estante ? 'location-shelf-error' : undefined
                }
                {...register('estante')}
              />
            </FormField>
            <FormField
              htmlFor="location-level"
              label="Nivel (opcional)"
              error={errors.nivel?.message}
            >
              <Input
                id="location-level"
                maxLength={20}
                placeholder="Ej. N-02"
                aria-invalid={Boolean(errors.nivel)}
                aria-describedby={
                  errors.nivel ? 'location-level-error' : undefined
                }
                {...register('nivel')}
              />
            </FormField>
          </div>
        </div>
        <div className="border-default -mx-5 mt-6 -mb-5 flex flex-col-reverse gap-3 border-t px-5 py-4 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isLoading}>
            {location ? 'Guardar cambios' : 'Crear ubicación'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
