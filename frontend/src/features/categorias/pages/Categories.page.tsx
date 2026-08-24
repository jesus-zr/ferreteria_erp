import { Pencil, Plus, Tags, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Skeleton } from '@/components/feedback/Skeleton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { SearchInput } from '@/components/ui/SearchInput'
import { CategoryForm } from '@/features/categorias/components/CategoryForm'
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '@/features/categorias/hooks/useCategories'
import type {
  Category,
  CategoryPayload,
} from '@/features/categorias/types/category.types'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'

export function CategoriesPage() {
  const [search, setSearch] = useState('')
  const [formState, setFormState] = useState<
    { isOpen: true; category: Category | null } | { isOpen: false }
  >({ isOpen: false })
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(
    null,
  )
  const role = useAuthStore((state) => state.user?.rol)
  const canManage = role === 'administrador'
  const debouncedSearch = useDebouncedValue(search.trim())
  const categoriesQuery = useCategories(debouncedSearch)
  const createMutation = useCreateCategory()
  const updateMutation = useUpdateCategory()
  const deleteMutation = useDeleteCategory()

  const closeForm = () => setFormState({ isOpen: false })

  const submitCategory = (payload: CategoryPayload) => {
    if (!formState.isOpen) return

    const options = {
      onSuccess: () => {
        toast.success(
          formState.category
            ? 'Categoría actualizada correctamente.'
            : 'Categoría creada correctamente.',
        )
        closeForm()
      },
      onError: (error: Error) => toast.error(error.message),
    }

    if (formState.category) {
      updateMutation.mutate(
        { idCategory: formState.category.idCategoria, payload },
        options,
      )
      return
    }

    createMutation.mutate(payload, options)
  }

  const confirmDelete = () => {
    if (!categoryToDelete) return
    deleteMutation.mutate(categoryToDelete.idCategoria, {
      onSuccess: () => {
        toast.success('Categoría eliminada correctamente.')
        setCategoryToDelete(null)
      },
      onError: (error) => toast.error(error.message),
    })
  }

  const categories = categoriesQuery.data ?? []
  const formIsLoading = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Catálogo"
        title="Categorías"
        description="Organiza los productos en grupos para agilizar su consulta y control."
        actions={
          canManage ? (
            <Button
              onClick={() => setFormState({ isOpen: true, category: null })}
            >
              <Plus aria-hidden="true" className="size-4" />
              Nueva categoría
            </Button>
          ) : undefined
        }
      />

      <Card className="overflow-hidden">
        <div className="border-default border-b p-4 sm:p-5">
          <div className="max-w-md">
            <SearchInput
              label="Buscar categorías"
              value={search}
              onChange={setSearch}
              placeholder="Buscar por nombre…"
            />
          </div>
        </div>

        {categoriesQuery.isPending ? (
          <div className="space-y-3 p-5" aria-label="Cargando categorías">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : categoriesQuery.isError ? (
          <div className="p-5">
            <ErrorState
              description={categoriesQuery.error.message}
              onRetry={() => void categoriesQuery.refetch()}
            />
          </div>
        ) : categories.length === 0 ? (
          <EmptyState
            title={
              search ? 'Sin coincidencias' : 'No hay categorías registradas'
            }
            description={
              search
                ? 'Prueba con otro término o limpia la búsqueda.'
                : 'Crea la primera categoría para organizar el catálogo.'
            }
          />
        ) : (
          <div
            role="region"
            aria-label="Tabla de categorías"
            tabIndex={0}
            className="focus-visible:outline-interactive overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
          >
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-app-secondary text-secondary">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Categoría
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    Descripción
                  </th>
                  {canManage ? (
                    <th
                      scope="col"
                      className="px-5 py-3 text-right font-semibold"
                    >
                      Acciones
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-default divide-y">
                {categories.map((category) => (
                  <tr key={category.idCategoria} className="hover:bg-app/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3 font-medium">
                        <span className="bg-brand-light text-brand flex size-9 items-center justify-center rounded-md">
                          <Tags aria-hidden="true" className="size-4" />
                        </span>
                        {category.nombre}
                      </div>
                    </td>
                    <td className="text-secondary max-w-xl px-5 py-4">
                      {category.descripcion || 'Sin descripción'}
                    </td>
                    {canManage ? (
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setFormState({ isOpen: true, category })
                            }
                            className="text-secondary hover:bg-app-secondary hover:text-brand focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2"
                            aria-label={`Editar ${category.nombre}`}
                          >
                            <Pencil aria-hidden="true" className="size-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCategoryToDelete(category)}
                            className="text-secondary hover:bg-error-bg hover:text-error focus-visible:outline-interactive rounded-md p-2 focus-visible:outline-2"
                            aria-label={`Eliminar ${category.nombre}`}
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <CategoryForm
        isOpen={formState.isOpen}
        category={formState.isOpen ? formState.category : null}
        isLoading={formIsLoading}
        onClose={closeForm}
        onSubmit={submitCategory}
      />
      <ConfirmDialog
        isOpen={Boolean(categoryToDelete)}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={confirmDelete}
        isLoading={deleteMutation.isPending}
        title="Eliminar categoría"
        description={`Se eliminará “${categoryToDelete?.nombre ?? ''}”. Esta acción no se puede deshacer y será rechazada si tiene productos asociados.`}
        confirmLabel="Eliminar categoría"
      />
    </div>
  )
}
