import { ArrowLeft, ShieldX } from 'lucide-react'
import { Link } from 'react-router-dom'

interface RouteErrorPageProps {
  code: '403' | '404'
}

const errorContent = {
  '403': {
    title: 'Acceso no autorizado',
    description: 'Tu rol no tiene permisos para consultar esta sección.',
  },
  '404': {
    title: 'Página no encontrada',
    description: 'La dirección solicitada no existe dentro del sistema.',
  },
} as const

export function RouteErrorPage({ code }: RouteErrorPageProps) {
  const content = errorContent[code]

  return (
    <main className="bg-app flex min-h-screen items-center justify-center px-4 text-center">
      <div className="max-w-md">
        <ShieldX
          aria-hidden="true"
          className="text-brand mx-auto mb-5 size-12"
        />
        <p className="text-brand text-sm font-bold tracking-wide">
          ERROR {code}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          {content.title}
        </h1>
        <p className="text-secondary mt-3 text-sm leading-6">
          {content.description}
        </p>
        <Link
          to="/"
          className="bg-interactive hover:bg-brand focus-visible:outline-interactive mt-7 inline-flex min-h-10 items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Volver al inicio
        </Link>
      </div>
    </main>
  )
}
