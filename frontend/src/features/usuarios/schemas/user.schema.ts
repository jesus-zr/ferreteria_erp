import { z } from 'zod'

export const manageableUserRoleSchema = z.enum(['almacen', 'ventas'])

export const systemUserSchema = z.object({
  idUsuario: z.number().int().positive(),
  nombres: z.string(),
  apellidos: z.string().nullable(),
  correo: z.email(),
  rol: manageableUserRoleSchema,
  estado: z.boolean(),
  fechaCreacion: z.string().min(1),
})

export const userListSchema = z.object({
  items: z.array(systemUserSchema),
  total: z.number().int().nonnegative(),
  pagina: z.number().int().positive(),
  limite: z.number().int().positive(),
  totalPaginas: z.number().int().nonnegative(),
})

const namesSchema = z
  .string()
  .trim()
  .min(1, 'Los nombres son obligatorios')
  .max(100, 'Los nombres no pueden superar 100 caracteres')

const lastNamesSchema = z
  .string()
  .trim()
  .max(100, 'Los apellidos no pueden superar 100 caracteres')

const emailSchema = z
  .string()
  .trim()
  .min(1, 'El correo es obligatorio')
  .max(100, 'El correo no puede superar 100 caracteres')
  .refine(
    (value) => z.email().safeParse(value).success,
    'El correo no tiene un formato válido',
  )

const passwordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .refine(
    (value) => new TextEncoder().encode(value).length <= 72,
    'La contraseña no puede superar 72 bytes',
  )

function passwordsMatch(
  values: { confirmPassword: string; password: string },
  context: z.RefinementCtx,
) {
  if (values.password !== values.confirmPassword) {
    context.addIssue({
      code: 'custom',
      message: 'Las contraseñas no coinciden',
      path: ['confirmPassword'],
    })
  }
}

export const createUserFormSchema = z
  .object({
    nombres: namesSchema,
    apellidos: lastNamesSchema,
    correo: emailSchema,
    rol: manageableUserRoleSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirma la contraseña'),
  })
  .superRefine(passwordsMatch)

export const updateUserFormSchema = z.object({
  nombres: namesSchema,
  apellidos: lastNamesSchema,
  correo: emailSchema,
  rol: manageableUserRoleSchema,
})

export const resetUserPasswordFormSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirma la contraseña'),
  })
  .superRefine(passwordsMatch)

export type CreateUserFormValues = z.infer<typeof createUserFormSchema>
export type UpdateUserFormValues = z.infer<typeof updateUserFormSchema>
export type ResetUserPasswordFormValues = z.infer<
  typeof resetUserPasswordFormSchema
>
