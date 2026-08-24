import { PackageOpen } from 'lucide-react'
import type { ReactNode } from 'react'

interface EmptyStateProps {
  action?: ReactNode
  description: string
  title: string
}

export function EmptyState({ action, description, title }: EmptyStateProps) {
  return (
    <div className="px-6 py-14 text-center">
      <span className="bg-app-secondary text-secondary mx-auto flex size-12 items-center justify-center rounded-full">
        <PackageOpen aria-hidden="true" className="size-6" />
      </span>
      <h2 className="mt-4 font-semibold">{title}</h2>
      <p className="text-secondary mx-auto mt-2 max-w-md text-sm leading-6">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
