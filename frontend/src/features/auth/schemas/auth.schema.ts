import { z } from 'zod'

export const userRoleSchema = z.enum(['administrador', 'almacen', 'ventas'])

export const authenticatedUserSchema = z.object({
  idUsuario: z.number().int().positive(),
  nombres: z.string(),
  apellidos: z.string().nullable(),
  correo: z.email(),
  rol: userRoleSchema,
  estado: z.boolean(),
})

export const loginResponseSchema = z.object({
  accessToken: z.string().min(1),
  tokenType: z.literal('Bearer'),
  expiresIn: z.number().int().positive(),
  usuario: authenticatedUserSchema,
})

export const loginSchema = z.object({
  correo: z
    .string()
    .trim()
    .min(1, 'Ingresa tu correo electrónico.')
    .pipe(z.email('Ingresa un correo electrónico válido.')),
  password: z
    .string()
    .min(1, 'Ingresa tu contraseña.')
    .min(6, 'La contraseña debe tener al menos 6 caracteres.'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
