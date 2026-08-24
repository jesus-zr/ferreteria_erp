import type { ReactNode } from 'react'

interface FormFieldProps {
  children: ReactNode
  error?: string | undefined
  htmlFor: string
  label: string
}

export function FormField({ children, error, htmlFor, label }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p
          id={`${htmlFor}-error`}
          role="alert"
          className="text-error mt-1.5 text-sm"
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}
