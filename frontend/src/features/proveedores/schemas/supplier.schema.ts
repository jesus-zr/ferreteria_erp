import { z } from 'zod'

export const supplierSchema = z.object({
  idProveedor: z.number().int().positive(),
  razonSocial: z.string(),
  ruc: z.string().nullable(),
  telefono: z.string().nullable(),
  direccion: z.string().nullable(),
  correo: z.string().nullable(),
})

export const supplierListSchema = z.object({
  items: z.array(supplierSchema),
  total: z.number().int().nonnegative(),
  pagina: z.number().int().positive(),
  limite: z.number().int().positive(),
  totalPaginas: z.number().int().nonnegative(),
})

export const supplierFormSchema = z.object({
  razonSocial: z
    .string()
    .trim()
    .min(1, 'La razón social es obligatoria')
    .max(150, 'La razón social no puede superar 150 caracteres'),
  ruc: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^\d{11}$/.test(value),
      'El RUC debe contener exactamente 11 dígitos',
    ),
  telefono: z
    .string()
    .trim()
    .max(20, 'El teléfono no puede superar 20 caracteres')
    .refine(
      (value) => value === '' || /^[0-9+()\-\s]+$/.test(value),
      'El teléfono contiene caracteres no permitidos',
    ),
  direccion: z.string(),
  correo: z
    .string()
    .trim()
    .max(100, 'El correo no puede superar 100 caracteres')
    .refine(
      (value) => value === '' || z.email().safeParse(value).success,
      'El correo no tiene un formato válido',
    ),
})

export type SupplierFormValues = z.infer<typeof supplierFormSchema>
