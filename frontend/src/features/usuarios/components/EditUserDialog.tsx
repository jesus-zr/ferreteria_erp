import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { useUser } from '@/features/usuarios/hooks/useUsers'
import {
  updateUserFormSchema,
  type UpdateUserFormValues,
} from '@/features/usuarios/schemas/user.schema'
import type { UpdateUserInput } from '@/features/usuarios/types/user.types'
import { MANAGEABLE_USER_ROLE_LABELS } from '@/features/usuarios/types/user.types'
import { formatDateTime } from '@/utils/formatters'

interface EditUserDialogProps {
  idUser: number | null
  isLoading: boolean
  onClose: () => void
  onSubmit: (idUser: number, input: UpdateUserInput) => void
}

const emptyValues: UpdateUserFormValues = {
  nombres: '',
  apellidos: '',
  correo: '',
  rol: 'ventas',
}

export function EditUserDialog({
  idUser,
  isLoading,
  onClose,
  onSubmit,
}: EditUserDialogProps) {
  const userQuery = useUser(idUser)
  const user = userQuery.data
  const {
    formState: { errors, isDirty },
    handleSubmit,
    register,
    reset,
  } = useForm<UpdateUserFormValues>({
    resolver: zodResolver(updateUserFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!user) {
      reset(emptyValues)
      return
    }

    reset({
      nombres: user.nombres,
      apellidos: user.apellidos ?? '',
      correo: user.correo,
      rol: user.rol,
    })
  }, [reset, user])

  const submitForm = (values: UpdateUserFormValues) => {
    if (!user) return
    const lastNames = values.apellidos.trim()
    onSubmit(user.idUsuario, {
      nombres: values.nombres.trim(),
      apellidos: lastNames || null,
      correo: values.correo.trim().toLowerCase(),
      rol: values.rol,
    })
  }

  const closeForm = () => {
    if (!isLoading) onClose()
  }

  return (
    <Modal
      isOpen={idUser !== null}
      onClose={closeForm}
      size="lg"
      title="Datos del usuario"
      description="Consulta y actualiza la información de la cuenta."
    >
      {userQuery.isPending ? (
        <div className="space-y-4 p-5 sm:p-6" aria-label="Cargando usuario">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : userQuery.isError ? (
        <div className="p-5 sm:p-6">
          <ErrorState
            description={userQuery.error.message}
            onRetry={() => void userQuery.refetch()}
          />
        </div>
      ) : user ? (
        <form
          noValidate
          onSubmit={handleSubmit(submitForm)}
          className="p-5 sm:p-6"
        >
          <div className="border-default bg-app-secondary mb-6 flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold">
                {MANAGEABLE_USER_ROLE_LABELS[user.rol]}
              </p>
              <p className="text-secondary mt-1 text-xs">
                Creado el {formatDateTime(user.fechaCreacion)}
              </p>
            </div>
            <Badge variant={user.estado ? 'success' : 'neutral'}>
              {user.estado ? 'Activo' : 'Inactivo'}
            </Badge>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              htmlFor="edit-user-names"
              label="Nombres"
              error={errors.nombres?.message}
            >
              <Input
                id="edit-user-names"
                autoFocus
                maxLength={100}
                disabled={isLoading}
                aria-invalid={Boolean(errors.nombres)}
                aria-describedby={
                  errors.nombres ? 'edit-user-names-error' : undefined
                }
                {...register('nombres')}
              />
            </FormField>

            <FormField
              htmlFor="edit-user-last-names"
              label="Apellidos (opcional)"
              error={errors.apellidos?.message}
            >
              <Input
                id="edit-user-last-names"
                maxLength={100}
                disabled={isLoading}
                aria-invalid={Boolean(errors.apellidos)}
                aria-describedby={
                  errors.apellidos ? 'edit-user-last-names-error' : undefined
                }
                {...register('apellidos')}
              />
            </FormField>

            <div className="sm:col-span-2">
              <FormField
                htmlFor="edit-user-email"
                label="Correo"
                error={errors.correo?.message}
              >
                <Input
                  id="edit-user-email"
                  type="email"
                  autoComplete="email"
                  maxLength={100}
                  disabled={isLoading}
                  aria-invalid={Boolean(errors.correo)}
                  aria-describedby={
                    errors.correo ? 'edit-user-email-error' : undefined
                  }
                  {...register('correo')}
                />
              </FormField>
            </div>

            <div className="sm:col-span-2">
              <FormField
                htmlFor="edit-user-role"
                label="Rol"
                error={errors.rol?.message}
              >
                <Select
                  id="edit-user-role"
                  disabled={isLoading}
                  aria-invalid={Boolean(errors.rol)}
                  aria-describedby={
                    errors.rol ? 'edit-user-role-error' : undefined
                  }
                  {...register('rol')}
                >
                  <option value="almacen">Almacén</option>
                  <option value="ventas">Ventas</option>
                </Select>
              </FormField>
            </div>
          </div>

          <div className="border-default -mx-5 mt-6 -mb-5 flex flex-col-reverse gap-3 border-t px-5 py-4 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">
            <Button
              variant="secondary"
              onClick={closeForm}
              disabled={isLoading}
            >
              Cerrar
            </Button>
            <Button type="submit" isLoading={isLoading} disabled={!isDirty}>
              Guardar cambios
            </Button>
          </div>
        </form>
      ) : null}
    </Modal>
  )
}
