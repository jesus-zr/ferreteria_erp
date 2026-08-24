import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { UserPasswordFields } from '@/features/usuarios/components/UserPasswordFields'
import {
  resetUserPasswordFormSchema,
  type ResetUserPasswordFormValues,
} from '@/features/usuarios/schemas/user.schema'
import type {
  ResetUserPasswordInput,
  SystemUser,
} from '@/features/usuarios/types/user.types'

interface ResetPasswordDialogProps {
  isLoading: boolean
  onClose: () => void
  onSubmit: (input: ResetUserPasswordInput) => void
  user: SystemUser | null
}

const emptyValues: ResetUserPasswordFormValues = {
  password: '',
  confirmPassword: '',
}

export function ResetPasswordDialog({
  isLoading,
  onClose,
  onSubmit,
  user,
}: ResetPasswordDialogProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<ResetUserPasswordFormValues>({
    resolver: zodResolver(resetUserPasswordFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    reset(emptyValues)
  }, [reset, user])

  const closeForm = () => {
    if (!isLoading) onClose()
  }

  return (
    <Modal
      isOpen={user !== null}
      onClose={closeForm}
      size="sm"
      title="Restablecer contraseña"
      description={
        user
          ? `Define una nueva contraseña para ${[user.nombres, user.apellidos].filter(Boolean).join(' ')}.`
          : 'Define una nueva contraseña para el usuario.'
      }
    >
      <form
        noValidate
        onSubmit={handleSubmit((values) =>
          onSubmit({ password: values.password }),
        )}
        className="p-5 sm:p-6"
      >
        <div className="space-y-5">
          <UserPasswordFields
            idPrefix="reset-user"
            disabled={isLoading}
            passwordError={errors.password?.message}
            confirmError={errors.confirmPassword?.message}
            passwordRegistration={register('password')}
            confirmRegistration={register('confirmPassword')}
          />
        </div>

        <div className="border-default -mx-5 mt-6 -mb-5 flex flex-col-reverse gap-3 border-t px-5 py-4 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={closeForm} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Restablecer contraseña
          </Button>
        </div>
      </form>
    </Modal>
  )
}
