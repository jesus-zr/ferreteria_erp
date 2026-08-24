import { zodResolver } from '@hookform/resolvers/zod'
import { Save } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import {
  configurationFormSchema,
  type ConfigurationFormValues,
} from '@/features/configuracion/schemas/configuration.schema'
import type {
  CompanyConfiguration,
  ConfigurationPayload,
} from '@/features/configuracion/types/configuration.types'

interface ConfigurationFormProps {
  configuration: CompanyConfiguration | null
  isLoading: boolean
  onSubmit: (payload: ConfigurationPayload) => void
}

const emptyValues: ConfigurationFormValues = {
  nombreEmpresa: '',
  ruc: '',
  moneda: '',
  zonaHoraria: '',
  direccion: '',
  telefono: '',
  correo: '',
}

function nullableValue(value: string) {
  const normalizedValue = value.trim()
  return normalizedValue || null
}

export function ConfigurationForm({
  configuration,
  isLoading,
  onSubmit,
}: ConfigurationFormProps) {
  const {
    formState: { errors, isDirty },
    handleSubmit,
    register,
    reset,
  } = useForm<ConfigurationFormValues>({
    resolver: zodResolver(configurationFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    reset(
      configuration
        ? {
            nombreEmpresa: configuration.nombreEmpresa ?? '',
            ruc: configuration.ruc ?? '',
            moneda: configuration.moneda ?? '',
            zonaHoraria: configuration.zonaHoraria ?? '',
            direccion: configuration.direccion ?? '',
            telefono: configuration.telefono ?? '',
            correo: configuration.correo ?? '',
          }
        : emptyValues,
    )
  }, [configuration, reset])

  const submitForm = (values: ConfigurationFormValues) => {
    onSubmit({
      nombreEmpresa: nullableValue(values.nombreEmpresa),
      ruc: nullableValue(values.ruc),
      moneda: nullableValue(values.moneda)?.toUpperCase() ?? null,
      zonaHoraria: nullableValue(values.zonaHoraria),
      direccion: nullableValue(values.direccion),
      telefono: nullableValue(values.telefono),
      correo: nullableValue(values.correo)?.toLowerCase() ?? null,
    })
  }

  return (
    <Card>
      <div className="border-default border-b p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Datos de la empresa</h2>
        <p className="text-secondary mt-1 text-sm">
          Estos parámetros identifican a la empresa y definen la configuración
          regional del sistema.
        </p>
      </div>

      <form onSubmit={handleSubmit(submitForm)} className="p-5 sm:p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            htmlFor="configuration-company-name"
            label="Nombre de la empresa"
            error={errors.nombreEmpresa?.message}
          >
            <Input
              id="configuration-company-name"
              maxLength={150}
              placeholder="J&P Huascarán"
              aria-invalid={Boolean(errors.nombreEmpresa)}
              aria-describedby={
                errors.nombreEmpresa
                  ? 'configuration-company-name-error'
                  : undefined
              }
              {...register('nombreEmpresa')}
            />
          </FormField>

          <FormField
            htmlFor="configuration-ruc"
            label="RUC"
            error={errors.ruc?.message}
          >
            <Input
              id="configuration-ruc"
              inputMode="numeric"
              maxLength={11}
              placeholder="20123456789"
              aria-invalid={Boolean(errors.ruc)}
              aria-describedby={
                errors.ruc ? 'configuration-ruc-error' : undefined
              }
              {...register('ruc')}
            />
          </FormField>

          <FormField
            htmlFor="configuration-currency"
            label="Moneda"
            error={errors.moneda?.message}
          >
            <Input
              id="configuration-currency"
              maxLength={10}
              placeholder="PEN"
              className="uppercase"
              aria-invalid={Boolean(errors.moneda)}
              aria-describedby={
                errors.moneda ? 'configuration-currency-error' : undefined
              }
              {...register('moneda')}
            />
          </FormField>

          <FormField
            htmlFor="configuration-timezone"
            label="Zona horaria"
            error={errors.zonaHoraria?.message}
          >
            <Input
              id="configuration-timezone"
              maxLength={50}
              placeholder="America/Lima"
              aria-invalid={Boolean(errors.zonaHoraria)}
              aria-describedby={
                errors.zonaHoraria ? 'configuration-timezone-error' : undefined
              }
              {...register('zonaHoraria')}
            />
          </FormField>

          <FormField
            htmlFor="configuration-email"
            label="Correo"
            error={errors.correo?.message}
          >
            <Input
              id="configuration-email"
              type="email"
              maxLength={100}
              placeholder="contacto@empresa.pe"
              aria-invalid={Boolean(errors.correo)}
              aria-describedby={
                errors.correo ? 'configuration-email-error' : undefined
              }
              {...register('correo')}
            />
          </FormField>

          <FormField
            htmlFor="configuration-phone"
            label="Teléfono"
            error={errors.telefono?.message}
          >
            <Input
              id="configuration-phone"
              type="tel"
              maxLength={20}
              placeholder="+51 999 999 999"
              aria-invalid={Boolean(errors.telefono)}
              aria-describedby={
                errors.telefono ? 'configuration-phone-error' : undefined
              }
              {...register('telefono')}
            />
          </FormField>

          <div className="md:col-span-2">
            <FormField
              htmlFor="configuration-address"
              label="Dirección"
              error={errors.direccion?.message}
            >
              <Textarea
                id="configuration-address"
                rows={4}
                placeholder="Dirección fiscal o comercial"
                aria-invalid={Boolean(errors.direccion)}
                aria-describedby={
                  errors.direccion ? 'configuration-address-error' : undefined
                }
                {...register('direccion')}
              />
            </FormField>
          </div>
        </div>

        <div className="border-default mt-6 flex justify-end border-t pt-5">
          <Button type="submit" isLoading={isLoading} disabled={!isDirty}>
            <Save aria-hidden="true" className="size-4" />
            Guardar configuración
          </Button>
        </div>
      </form>
    </Card>
  )
}
