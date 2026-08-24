import type { TextareaHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'border-default bg-surface text-primary placeholder:text-disabled focus:border-interactive focus:ring-interactive/15 disabled:bg-app-secondary disabled:text-disabled aria-invalid:border-error aria-invalid:focus:ring-error/15 min-h-24 w-full resize-y rounded-md border px-3 py-2 text-sm transition-colors outline-none focus:ring-2 disabled:cursor-not-allowed',
        className,
      )}
      {...props}
    />
  )
}
