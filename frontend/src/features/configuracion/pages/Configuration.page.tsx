import { toast } from 'sonner'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Card } from '@/components/ui/Card'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { ConfigurationForm } from '@/features/configuracion/components/ConfigurationForm'
import { ConfigurationSummary } from '@/features/configuracion/components/ConfigurationSummary'
import {
  useConfiguration,
  useUpdateConfiguration,
} from '@/features/configuracion/hooks/useConfiguration'
import type { ConfigurationPayload } from '@/features/configuracion/types/configuration.types'

export function ConfigurationPage() {
  const role = useAuthStore((state) => state.user?.rol)
  const canEdit = role === 'administrador'
  const configurationQuery = useConfiguration()
  const updateMutation = useUpdateConfiguration()

  const submitConfiguration = (payload: ConfigurationPayload) => {
    updateMutation.mutate(payload, {
      onSuccess: () => toast.success('Configuración guardada correctamente.'),
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Sistema"
        title="Configuración"
        description={
          canEdit
            ? 'Administra la identidad y los parámetros regionales de la empresa.'
            : 'Consulta la identidad y los parámetros regionales de la empresa.'
        }
      />

      {configurationQuery.isPending ? (
        <div className="space-y-4" aria-label="Cargando configuración">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      ) : configurationQuery.isError ? (
        <ErrorState
          description={configurationQuery.error.message}
          onRetry={() => void configurationQuery.refetch()}
        />
      ) : canEdit ? (
        <ConfigurationForm
          configuration={configurationQuery.data}
          isLoading={updateMutation.isPending}
          onSubmit={submitConfiguration}
        />
      ) : configurationQuery.data ? (
        <ConfigurationSummary configuration={configurationQuery.data} />
      ) : (
        <Card>
          <EmptyState
            title="Configuración pendiente"
            description="La empresa aún no tiene parámetros registrados. Un administrador puede completar esta información."
          />
        </Card>
      )}
    </div>
  )
}
