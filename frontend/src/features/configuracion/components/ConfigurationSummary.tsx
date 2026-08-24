import {
  Building2,
  Clock3,
  Coins,
  Mail,
  MapPin,
  Phone,
  ReceiptText,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Card } from '@/components/ui/Card'
import type { CompanyConfiguration } from '@/features/configuracion/types/configuration.types'

interface ConfigurationSummaryProps {
  configuration: CompanyConfiguration
}

interface SummaryItem {
  icon: LucideIcon
  label: string
  value: string | null
}

export function ConfigurationSummary({
  configuration,
}: ConfigurationSummaryProps) {
  const items: SummaryItem[] = [
    {
      icon: Building2,
      label: 'Empresa',
      value: configuration.nombreEmpresa,
    },
    { icon: ReceiptText, label: 'RUC', value: configuration.ruc },
    { icon: Coins, label: 'Moneda', value: configuration.moneda },
    {
      icon: Clock3,
      label: 'Zona horaria',
      value: configuration.zonaHoraria,
    },
    { icon: Mail, label: 'Correo', value: configuration.correo },
    { icon: Phone, label: 'Teléfono', value: configuration.telefono },
    { icon: MapPin, label: 'Dirección', value: configuration.direccion },
  ]

  return (
    <Card className="overflow-hidden">
      <div className="border-default border-b p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Datos de la empresa</h2>
        <p className="text-secondary mt-1 text-sm">
          Consulta de los parámetros generales registrados por un administrador.
        </p>
      </div>
      <dl className="grid md:grid-cols-2">
        {items.map(({ icon: Icon, label, value }, index) => (
          <div
            key={label}
            className={[
              'border-default flex gap-3 p-5 sm:p-6',
              index < items.length - 1 ? 'border-b' : '',
              index % 2 === 0 ? 'md:border-r' : '',
              index === items.length - 2 ? 'md:border-b-0' : '',
            ].join(' ')}
          >
            <span className="bg-brand-light text-brand flex size-10 shrink-0 items-center justify-center rounded-md">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <dt className="text-secondary text-xs font-medium tracking-wide uppercase">
                {label}
              </dt>
              <dd className="mt-1 text-sm font-semibold break-words">
                {value || 'No registrado'}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </Card>
  )
}
