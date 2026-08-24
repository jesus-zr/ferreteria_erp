import { KeyRound, Pencil, Plus, RotateCcw, UserRoundX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { Select } from '@/components/ui/Select'
import { CreateUserForm } from '@/features/usuarios/components/CreateUserForm'
import { EditUserDialog } from '@/features/usuarios/components/EditUserDialog'
import { ResetPasswordDialog } from '@/features/usuarios/components/ResetPasswordDialog'
import {
  useCreateUser,
  useDeactivateUser,
  useReactivateUser,
  useResetUserPassword,
  useUpdateUser,
  useUsers,
} from '@/features/usuarios/hooks/useUsers'
import type {
  CreateUserInput,
  ManageableUserRole,
  ResetUserPasswordInput,
  SystemUser,
  UpdateUserInput,
  UserListParams,
} from '@/features/usuarios/types/user.types'
import { MANAGEABLE_USER_ROLE_LABELS } from '@/features/usuarios/types/user.types'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { formatDateTime } from '@/utils/formatters'
import { HttpError } from '@/utils/http-error'

type UserStatusFilter = 'active' | 'all' | 'inactive'

interface UserStatusAction {
  type: 'deactivate' | 'reactivate'
  user: SystemUser
}

const PAGE_SIZE = 20

function fullName(user: SystemUser) {
  return [user.nombres, user.apellidos].filter(Boolean).join(' ')
}

function mutationErrorMessage(error: Error) {
  if (error instanceof HttpError && error.statusCode === 409) {
    return 'Ya existe un usuario con ese correo.'
  }

  return error.message
}

export function UsersPage() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<ManageableUserRole | ''>('')
  const [status, setStatus] = useState<UserStatusFilter>('active')
  const [page, setPage] = useState(1)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [passwordUser, setPasswordUser] = useState<SystemUser | null>(null)
  const [statusAction, setStatusAction] = useState<UserStatusAction | null>(
    null,
  )
  const debouncedSearch = useDebouncedValue(search.trim())
  const query = useMemo<UserListParams>(
    () => ({
      ...(debouncedSearch ? { buscar: debouncedSearch } : {}),
      ...(role ? { rol: role } : {}),
      ...(status === 'active' ? { estado: true } : {}),
      ...(status === 'inactive' ? { estado: false } : {}),
      pagina: page,
      limite: PAGE_SIZE,
    }),
    [debouncedSearch, page, role, status],
  )

  const usersQuery = useUsers(query)
  const createMutation = useCreateUser()
  const updateMutation = useUpdateUser()
  const resetPasswordMutation = useResetUserPassword()
  const deactivateMutation = useDeactivateUser()
  const reactivateMutation = useReactivateUser()
  const users = usersQuery.data?.items ?? []
  const statusMutationIsPending =
    deactivateMutation.isPending || reactivateMutation.isPending
  const actionsAreDisabled =
    statusMutationIsPending ||
    resetPasswordMutation.isPending ||
    updateMutation.isPending

  const resetPageAnd = (callback: () => void) => {
    setPage(1)
    callback()
  }

  const submitCreateUser = (input: CreateUserInput) => {
    createMutation.mutate(input, {
      onSuccess: () => {
        toast.success('Usuario creado correctamente.')
        setIsCreateOpen(false)
      },
      onError: (error) => toast.error(mutationErrorMessage(error)),
    })
  }

  const submitUpdateUser = (idUser: number, input: UpdateUserInput) => {
    updateMutation.mutate(
      { idUser, input },
      {
        onSuccess: () => {
          toast.success('Usuario actualizado correctamente.')
          setSelectedUserId(null)
        },
        onError: (error) => toast.error(mutationErrorMessage(error)),
      },
    )
  }

  const submitResetPassword = (input: ResetUserPasswordInput) => {
    if (!passwordUser) return

    resetPasswordMutation.mutate(
      { idUser: passwordUser.idUsuario, input },
      {
        onSuccess: () => {
          toast.success('Contraseña restablecida correctamente.')
          setPasswordUser(null)
        },
        onError: (error) => toast.error(mutationErrorMessage(error)),
      },
    )
  }

  const confirmStatusAction = () => {
    if (!statusAction) return

    const options = {
      onSuccess: () => {
        toast.success(
          statusAction.type === 'deactivate'
            ? 'Usuario desactivado correctamente.'
            : 'Usuario reactivado correctamente.',
        )
        setStatusAction(null)
      },
      onError: (error: Error) => toast.error(mutationErrorMessage(error)),
    }

    if (statusAction.type === 'deactivate') {
      deactivateMutation.mutate(statusAction.user.idUsuario, options)
    } else {
      reactivateMutation.mutate(statusAction.user.idUsuario, options)
    }
  }

  const hasFilters =
    Boolean(search.trim()) || Boolean(role) || status !== 'active'

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administración"
        title="Usuarios"
        description="Gestiona las cuentas del personal de almacén y ventas."
        actions={
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus aria-hidden="true" className="size-4" />
            Nuevo usuario
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="border-default border-b p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px_200px]">
            <SearchInput
              label="Buscar usuarios"
              value={search}
              onChange={(value) => resetPageAnd(() => setSearch(value))}
              placeholder="Nombre o correo…"
            />
            <Select
              aria-label="Filtrar usuarios por rol"
              value={role}
              onChange={(event) =>
                resetPageAnd(() =>
                  setRole(event.target.value as ManageableUserRole | ''),
                )
              }
            >
              <option value="">Todos los roles</option>
              <option value="almacen">Almacén</option>
              <option value="ventas">Ventas</option>
            </Select>
            <Select
              aria-label="Filtrar usuarios por estado"
              value={status}
              onChange={(event) =>
                resetPageAnd(() =>
                  setStatus(event.target.value as UserStatusFilter),
                )
              }
            >
              <option value="active">Usuarios activos</option>
              <option value="inactive">Usuarios inactivos</option>
              <option value="all">Todos los estados</option>
            </Select>
          </div>
        </div>

        {usersQuery.isPending ? (
          <div className="space-y-3 p-5" aria-label="Cargando usuarios">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : usersQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description={usersQuery.error.message}
              onRetry={() => void usersQuery.refetch()}
            />
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            title={
              hasFilters
                ? 'No se encontraron usuarios'
                : 'No hay usuarios registrados'
            }
            description={
              hasFilters
                ? 'Prueba con otros filtros o limpia la búsqueda.'
                : 'Crea la primera cuenta para el personal de almacén o ventas.'
            }
          />
        ) : (
          <>
            <div
              role="region"
              aria-label="Tabla de usuarios"
              tabIndex={0}
              className="focus-visible:outline-interactive overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
              aria-busy={usersQuery.isFetching}
            >
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="bg-app-secondary text-secondary">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Usuario
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Correo
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Rol
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Estado
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Fecha de creación
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 text-right font-semibold"
                    >
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-default divide-y">
                  {users.map((user) => (
                    <tr key={user.idUsuario} className="hover:bg-app/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="bg-brand-light text-brand flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                            {user.nombres.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-semibold">{fullName(user)}</p>
                            <p className="text-secondary mt-1 text-xs">
                              ID {user.idUsuario}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="text-secondary px-5 py-4">
                        {user.correo}
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant="info">
                          {MANAGEABLE_USER_ROLE_LABELS[user.rol]}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant={user.estado ? 'success' : 'neutral'}>
                          {user.estado ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </td>
                      <td className="text-secondary px-5 py-4">
                        {formatDateTime(user.fechaCreacion)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedUserId(user.idUsuario)}
                            disabled={actionsAreDisabled}
                            title="Ver o editar"
                            aria-label={`Ver o editar ${fullName(user)}`}
                            className="text-secondary hover:bg-app-secondary hover:text-brand focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Pencil aria-hidden="true" className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPasswordUser(user)}
                            disabled={actionsAreDisabled}
                            title="Restablecer contraseña"
                            aria-label={`Restablecer contraseña de ${fullName(user)}`}
                            className="text-secondary hover:bg-app-secondary hover:text-brand focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <KeyRound aria-hidden="true" className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setStatusAction({
                                user,
                                type: user.estado ? 'deactivate' : 'reactivate',
                              })
                            }
                            disabled={actionsAreDisabled}
                            title={
                              user.estado
                                ? 'Desactivar usuario'
                                : 'Reactivar usuario'
                            }
                            aria-label={`${user.estado ? 'Desactivar' : 'Reactivar'} ${fullName(user)}`}
                            className="text-secondary hover:bg-app-secondary hover:text-primary focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {user.estado ? (
                              <UserRoundX
                                aria-hidden="true"
                                className="size-4"
                              />
                            ) : (
                              <RotateCcw
                                aria-hidden="true"
                                className="size-4"
                              />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={usersQuery.data?.pagina ?? page}
              totalPages={usersQuery.data?.totalPaginas ?? 0}
              totalItems={usersQuery.data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <CreateUserForm
        isOpen={isCreateOpen}
        isLoading={createMutation.isPending}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={submitCreateUser}
      />
      <EditUserDialog
        idUser={selectedUserId}
        isLoading={updateMutation.isPending}
        onClose={() => setSelectedUserId(null)}
        onSubmit={submitUpdateUser}
      />
      <ResetPasswordDialog
        user={passwordUser}
        isLoading={resetPasswordMutation.isPending}
        onClose={() => setPasswordUser(null)}
        onSubmit={submitResetPassword}
      />
      <ConfirmDialog
        isOpen={Boolean(statusAction)}
        onClose={() => {
          if (!statusMutationIsPending) setStatusAction(null)
        }}
        onConfirm={confirmStatusAction}
        isLoading={statusMutationIsPending}
        title={
          statusAction?.type === 'reactivate'
            ? 'Reactivar usuario'
            : 'Desactivar usuario'
        }
        description={
          statusAction?.type === 'reactivate'
            ? 'El usuario podrá volver a iniciar sesión con sus credenciales.'
            : 'El usuario no podrá iniciar sesión hasta que sea reactivado.'
        }
        confirmLabel={
          statusAction?.type === 'reactivate'
            ? 'Reactivar usuario'
            : 'Desactivar usuario'
        }
        variant={statusAction?.type === 'reactivate' ? 'primary' : 'danger'}
      />
    </div>
  )
}
