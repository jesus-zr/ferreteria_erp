import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'

import { FormField } from '@/components/forms/FormField'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Textarea } from '@/components/ui/Textarea'
import {
  categoryFormSchema,
  type CategoryFormValues,
} from '@/features/categorias/schemas/category.schema'
import type {
  Category,
  CategoryPayload,
} from '@/features/categorias/types/category.types'

interface CategoryFormProps {
  category: Category | null
  isLoading: boolean
  isOpen: boolean
  onClose: () => void
  onSubmit: (payload: CategoryPayload) => void
}

const emptyValues: CategoryFormValues = {
  nombre: '',
  descripcion: '',
}

export function CategoryForm({
  category,
  isLoading,
  isOpen,
  onClose,
  onSubmit,
}: CategoryFormProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!isOpen) return
    reset(
      category
        ? {
            nombre: category.nombre,
            descripcion: category.descripcion ?? '',
          }
        : emptyValues,
    )
  }, [category, isOpen, reset])

  const submitForm = (values: CategoryFormValues) => {
    const description = values.descripcion.trim()
    onSubmit({
      nombre: values.nombre.trim(),
      descripcion: description || null,
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={category ? 'Editar categoría' : 'Nueva categoría'}
      description="Organiza el catálogo para facilitar búsquedas y reportes."
    >
      <form onSubmit={handleSubmit(submitForm)} className="p-5 sm:p-6">
        <div className="space-y-5">
          <FormField
            htmlFor="category-name"
            label="Nombre"
            error={errors.nombre?.message}
          >
            <Input
              id="category-name"
              autoFocus
              maxLength={100}
              aria-invalid={Boolean(errors.nombre)}
              aria-describedby={
                errors.nombre ? 'category-name-error' : undefined
              }
              {...register('nombre')}
            />
          </FormField>
          <FormField
            htmlFor="category-description"
            label="Descripción (opcional)"
            error={errors.descripcion?.message}
          >
            <Textarea
              id="category-description"
              rows={4}
              aria-invalid={Boolean(errors.descripcion)}
              aria-describedby={
                errors.descripcion ? 'category-description-error' : undefined
              }
              {...register('descripcion')}
            />
          </FormField>
        </div>
        <div className="border-default -mx-5 mt-6 -mb-5 flex flex-col-reverse gap-3 border-t px-5 py-4 sm:-mx-6 sm:-mb-6 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isLoading}>
            {category ? 'Guardar cambios' : 'Crear categoría'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
