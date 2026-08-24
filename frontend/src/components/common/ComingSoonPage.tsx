import { Construction } from 'lucide-react'

import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/ui/Card'

interface ComingSoonPageProps {
  description: string
  stage: string
  title: string
}

export function ComingSoonPage({
  description,
  stage,
  title,
}: ComingSoonPageProps) {
  return (
    <div className="space-y-7">
      <PageHeader title={title} description={description} />
      <Card className="p-8 text-center sm:p-12">
        <span className="bg-brand-light text-brand mx-auto flex size-12 items-center justify-center rounded-lg">
          <Construction aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-4 font-semibold">Módulo preparado para {stage}</h2>
        <p className="text-secondary mx-auto mt-2 max-w-lg text-sm leading-6">
          La ruta y sus permisos ya están configurados. Su funcionalidad se
          implementará en la etapa correspondiente.
        </p>
      </Card>
    </div>
  )
}
