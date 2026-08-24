import { AlertTriangle, RefreshCw } from 'lucide-react'

import { Button } from '@/components/ui/Button'

interface ErrorStateProps {
  description?: string | undefined
  onRetry?: () => void
  title?: string
}

export function ErrorState({
  description = 'No fue posible obtener la información solicitada.',
  onRetry,
  title = 'Ocurrió un problema',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="border-error/30 bg-error-bg rounded-lg border p-6 text-center"
    >
      <AlertTriangle
        aria-hidden="true"
        className="text-error mx-auto mb-3 size-7"
      />
      <h2 className="text-primary font-semibold">{title}</h2>
      <p className="text-secondary mx-auto mt-2 max-w-lg text-sm leading-6">
        {description}
      </p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry} className="mt-5">
          <RefreshCw aria-hidden="true" className="size-4" />
          Reintentar
        </Button>
      ) : null}
    </div>
  )
}
