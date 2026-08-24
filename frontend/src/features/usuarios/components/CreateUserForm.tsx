import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { UserPasswordFields } from '@/features/usuarios/components/UserPasswordFields'
import {
  createUserFormSchema,
  type CreateUserFormValues,
} from '@/features/usuarios/schemas/user.schema'
import type { CreateUserInput } from '@/features/usuarios/types/user.types'

interface CreateUserFormProps {
  isLoading: boolean
  isOpen: boolean
  onClose: () => void
  onSubmit: (input: CreateUserInput) => void
}

const emptyValues: CreateUserFormValues = {
  nombres: '',
  apellidos: '',
  correo: '',
  rol: 'ventas',
  password: '',
  confirmPassword: '',
}

export function CreateUserForm({
  isLoading,
  isOpen,
  onClose,
  onSubmit,
}: CreateUserFormProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    reset(emptyValues)
  }, [isOpen, reset])

  const submitForm = (values: CreateUserFormValues) => {
    const lastNames = values.apellidos.trim()
    onSubmit({
      nombres: values.nombres.trim(),
      apellidos: lastNames || null,
      correo: values.correo.trim().toLowerCase(),
      password: values.password,
      rol: values.rol,
    })
  }

  const closeForm = () => {
    if (!isLoading) onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={closeForm}
      size="lg"
      title="Nuevo usuario"
      description="Crea una cuenta para el personal de almacén o ventas."
    >
      <form
        noValidate
        onSubmit={handleSubmit(submitForm)}
        className="p-5 sm:p-6"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            htmlFor="create-user-names"
            label="Nombres"
            error={errors.nombres?.message}
          >
            <Input
              id="create-user-names"
              autoFocus
              maxLength={100}
              disabled={isLoading}
              aria-invalid={Boolean(errors.nombres)}
              aria-describedby={
                errors.nombres ? 'create-user-names-error' : undefined
              }
              {...register('nombres')}
            />
          </FormField>

          <FormField
            htmlFor="create-user-last-names"
            label="Apellidos (opcional)"
            error={errors.apellidos?.message}
          >
            <Input
              id="create-user-last-names"
              maxLength={100}
              disabled={isLoading}
              aria-invalid={Boolean(errors.apellidos)}
              aria-describedby={
                errors.apellidos ? 'create-user-last-names-error' : undefined
              }
              {...register('apellidos')}
            />
          </FormField>

          <div className="sm:col-span-2">
            <FormField
              htmlFor="create-user-email"
              label="Correo"
              error={errors.correo?.message}
            >
              <Input
                id="create-user-email"
                type="email"
                autoComplete="email"
                maxLength={100}
                disabled={isLoading}
                aria-invalid={Boolean(errors.correo)}
                aria-describedby={
                  errors.correo ? 'create-user-email-error' : undefined
                }
                {...register('correo')}
              />
            </FormField>
          </div>

          <div className="sm:col-span-2">
            <FormField
              htmlFor="create-user-role"
              label="Rol"
              error={errors.rol?.message}
            >
              <Select
                id="create-user-role"
                disabled={isLoading}
                aria-invalid={Boolean(errors.rol)}
                aria-describedby={
                  errors.rol ? 'create-user-role-error' : undefined
                }
                {...register('rol')}
              >
                <option value="almacen">Almacén</option>
                <option value="ventas">Ventas</option>
              </Select>
            </FormField>
          </div>

          <UserPasswordFields
            idPrefix="create-user"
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
            Crear usuario
          </Button>
        </div>
      </form>
    </Modal>
  )
}
