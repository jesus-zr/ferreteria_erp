import { LoaderCircle, Wrench } from 'lucide-react'

interface FullScreenLoaderProps {
  message?: string
}

export function FullScreenLoader({
  message = 'Cargando aplicación…',
}: FullScreenLoaderProps) {
  return (
    <main className="bg-app text-primary flex min-h-screen items-center justify-center px-4">
      <div className="text-center" role="status" aria-live="polite">
        <div className="bg-brand-dark mx-auto mb-5 flex size-12 items-center justify-center rounded-lg text-white">
          <Wrench aria-hidden="true" className="size-6" />
        </div>
        <LoaderCircle
          aria-hidden="true"
          className="text-interactive mx-auto mb-3 size-6 animate-spin"
        />
        <p className="text-secondary text-sm font-medium">{message}</p>
      </div>
    </main>
  )
}
