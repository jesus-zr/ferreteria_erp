import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

import { Button } from '@/components/ui/Button'

interface ApplicationErrorBoundaryProps {
  children: ReactNode
}

interface ApplicationErrorBoundaryState {
  hasError: boolean
}

export class ApplicationErrorBoundary extends Component<
  ApplicationErrorBoundaryProps,
  ApplicationErrorBoundaryState
> {
  state: ApplicationErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ApplicationErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('Error de renderizado no recuperable', error, errorInfo)
    }
  }

  private reloadApplication = () => {
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="bg-app flex min-h-screen items-center justify-center px-4 text-center">
        <div
          role="alert"
          className="border-error/30 bg-surface w-full max-w-lg rounded-lg border p-8"
        >
          <span className="bg-error-bg text-error mx-auto flex size-12 items-center justify-center rounded-full">
            <AlertTriangle aria-hidden="true" className="size-6" />
          </span>
          <h1 className="mt-4 text-2xl font-bold">
            La aplicación encontró un problema
          </h1>
          <p className="text-secondary mt-3 text-sm leading-6">
            Recarga el sistema para recuperar la sesión. Si el problema
            continúa, comunícalo al administrador.
          </p>
          <Button onClick={this.reloadApplication} className="mt-6">
            <RefreshCw aria-hidden="true" className="size-4" />
            Recargar aplicación
          </Button>
        </div>
      </main>
    )
  }
}
