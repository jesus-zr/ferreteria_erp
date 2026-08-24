import {
  keepPreviousData,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  createUser,
  deactivateUser,
  getUser,
  getUsers,
  reactivateUser,
  resetUserPassword,
  updateUser,
} from '@/features/usuarios/services/users.service'
import type {
  ResetUserPasswordInput,
  UpdateUserInput,
  UserListParams,
} from '@/features/usuarios/types/user.types'

export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (idUser: number | null) => [...userKeys.details(), idUser] as const,
}

export function useUsers(params: UserListParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => getUsers(params),
    placeholderData: keepPreviousData,
  })
}

export function useUser(idUser: number | null) {
  return useQuery({
    queryKey: userKeys.detail(idUser),
    queryFn: idUser === null ? skipToken : () => getUser(idUser),
  })
}

function useInvalidateUsers() {
  const queryClient = useQueryClient()

  return async (idUser?: number) => {
    await queryClient.invalidateQueries({ queryKey: userKeys.lists() })
    if (idUser !== undefined) {
      await queryClient.invalidateQueries({
        queryKey: userKeys.detail(idUser),
      })
    }
  }
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: createUser,
    onSuccess: async (user) => invalidate(user.idUsuario),
  })
}

export function useUpdateUser() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: ({
      idUser,
      input,
    }: {
      idUser: number
      input: UpdateUserInput
    }) => updateUser(idUser, input),
    onSuccess: async (user) => invalidate(user.idUsuario),
  })
}

export function useResetUserPassword() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: ({
      idUser,
      input,
    }: {
      idUser: number
      input: ResetUserPasswordInput
    }) => resetUserPassword(idUser, input),
    onSuccess: (_, variables) => {
      void invalidate(variables.idUser)
    },
  })
}

export function useDeactivateUser() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: deactivateUser,
    onSuccess: async (_, idUser) => invalidate(idUser),
  })
}

export function useReactivateUser() {
  const invalidate = useInvalidateUsers()

  return useMutation({
    mutationFn: reactivateUser,
    onSuccess: async (user) => invalidate(user.idUsuario),
  })
}
