import { z } from 'zod'

export const categorySchema = z.object({
  idCategoria: z.number().int().positive(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
})

export const categoriesSchema = z.array(categorySchema)

export const categoryFormSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(100, 'El nombre no puede superar 100 caracteres'),
  descripcion: z.string(),
})

export type CategoryFormValues = z.infer<typeof categoryFormSchema>
