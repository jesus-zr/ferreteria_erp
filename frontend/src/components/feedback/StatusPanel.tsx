import { AlertTriangle, CheckCircle2, LoaderCircle } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface StatusPanelProps {
  icon: LucideIcon
  title: string
  label: string
  value: string | undefined
  isLoading: boolean
  error: Error | null
}

function isHealthyStatus(value: string) {
  return /^(ok|up|healthy|connected|conectado|operativo)$/i.test(value.trim())
}

export function StatusPanel({
  icon: Icon,
  title,
  label,
  value,
  isLoading,
  error,
}: StatusPanelProps) {
  if (isLoading) {
    return (
      <article
        aria-busy="true"
        className="border-default bg-surface rounded-lg border p-5"
      >
        <div className="mb-5 flex items-center gap-3">
          <div className="bg-app-secondary text-secondary flex size-9 items-center justify-center rounded-md">
            <Icon aria-hidden="true" className="size-5" />
          </div>
          <h3 className="font-semibold">{title}</h3>
        </div>
        <div className="text-secondary flex items-center gap-3 text-sm">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          Consultando estado…
        </div>
      </article>
    )
  }

  if (error) {
    return (
      <article
        role="alert"
        className="border-error/30 bg-error-bg rounded-lg border p-5"
      >
        <div className="text-error mb-4 flex items-center gap-3">
          <AlertTriangle aria-hidden="true" className="size-5" />
          <h3 className="font-semibold">{title}: sin conexión</h3>
        </div>
        <p className="text-primary text-sm leading-6">{error.message}</p>
      </article>
    )
  }

  const normalizedValue = value ?? 'Respuesta no disponible'
  const healthy = isHealthyStatus(normalizedValue)

  return (
    <article className="border-default bg-surface rounded-lg border p-5">
      <div className="mb-5 flex items-center gap-3">
        <div className="bg-brand-light text-brand flex size-9 items-center justify-center rounded-md">
          <Icon aria-hidden="true" className="size-5" />
        </div>
        <h3 className="font-semibold">{title}</h3>
      </div>
      <div className="flex items-center gap-3">
        {healthy ? (
          <CheckCircle2 aria-hidden="true" className="text-success size-5" />
        ) : (
          <AlertTriangle aria-hidden="true" className="text-warning size-5" />
        )}
        <div>
          <p className="text-secondary text-xs font-medium">{label}</p>
          <p className="font-semibold capitalize">{normalizedValue}</p>
        </div>
      </div>
    </article>
  )
}
