import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from '@/App'
import { AppProviders } from '@/app/providers/AppProviders'
import { ApplicationErrorBoundary } from '@/components/feedback/ApplicationErrorBoundary'
import '@/styles/globals.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('No se encontró el elemento raíz de la aplicación.')
}

createRoot(rootElement).render(
  <StrictMode>
    <ApplicationErrorBoundary>
      <AppProviders>
        <App />
      </AppProviders>
    </ApplicationErrorBoundary>
  </StrictMode>,
)
