import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { Input } from '@/components/ui/Input'

interface UserPasswordFieldsProps {
  confirmError?: string | undefined
  confirmRegistration: UseFormRegisterReturn
  disabled: boolean
  idPrefix: string
  passwordError?: string | undefined
  passwordRegistration: UseFormRegisterReturn
}

export function UserPasswordFields({
  confirmError,
  confirmRegistration,
  disabled,
  idPrefix,
  passwordError,
  passwordRegistration,
}: UserPasswordFieldsProps) {
  const [showPassword, setShowPassword] = useState(false)
  const passwordId = `${idPrefix}-password`
  const confirmId = `${idPrefix}-confirm-password`
  const passwordHintId = `${passwordId}-hint`

  return (
    <>
      <FormField htmlFor={passwordId} label="Contraseña" error={passwordError}>
        <div className="relative">
          <Input
            id={passwordId}
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            disabled={disabled}
            className="pr-11"
            aria-invalid={Boolean(passwordError)}
            aria-describedby={[
              passwordHintId,
              passwordError ? `${passwordId}-error` : '',
            ]
              .filter(Boolean)
              .join(' ')}
            {...passwordRegistration}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            disabled={disabled}
            aria-label={
              showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
            }
            className="text-secondary hover:text-primary focus-visible:outline-interactive absolute inset-y-0 right-0 flex w-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-3px] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="size-5" />
            ) : (
              <Eye aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
        <p id={passwordHintId} className="text-secondary mt-1.5 text-xs">
          Entre 8 caracteres y 72 bytes UTF-8.
        </p>
      </FormField>

      <FormField
        htmlFor={confirmId}
        label="Confirmar contraseña"
        error={confirmError}
      >
        <Input
          id={confirmId}
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          disabled={disabled}
          aria-invalid={Boolean(confirmError)}
          aria-describedby={confirmError ? `${confirmId}-error` : undefined}
          {...confirmRegistration}
        />
      </FormField>
    </>
  )
}
