import { z } from 'zod'

function isValidTimeZone(value: string) {
  if (value === '') return true

  try {
    new Intl.DateTimeFormat('es-PE', { timeZone: value }).format()
    return true
  } catch {
    return false
  }
}

export const configurationSchema = z.object({
  idConfiguracion: z.number().int().positive(),
  nombreEmpresa: z.string().nullable(),
  ruc: z.string().nullable(),
  moneda: z.string().nullable(),
  zonaHoraria: z.string().nullable(),
  direccion: z.string().nullable(),
  telefono: z.string().nullable(),
  correo: z.string().nullable(),
})

export const nullableConfigurationSchema = configurationSchema.nullable()

export const configurationFormSchema = z.object({
  nombreEmpresa: z
    .string()
    .trim()
    .max(150, 'El nombre no puede superar 150 caracteres'),
  ruc: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^\d{11}$/.test(value),
      'El RUC debe contener exactamente 11 dígitos',
    ),
  moneda: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^[a-zA-Z]{3,10}$/.test(value),
      'Usa entre 3 y 10 letras, por ejemplo PEN',
    ),
  zonaHoraria: z
    .string()
    .trim()
    .max(50, 'La zona horaria no puede superar 50 caracteres')
    .refine(
      isValidTimeZone,
      'Ingresa una zona horaria válida, por ejemplo America/Lima',
    ),
  direccion: z.string(),
  telefono: z
    .string()
    .trim()
    .max(20, 'El teléfono no puede superar 20 caracteres')
    .refine(
      (value) => value === '' || /^[0-9+()\-\s]+$/.test(value),
      'El teléfono contiene caracteres no permitidos',
    ),
  correo: z
    .string()
    .trim()
    .max(100, 'El correo no puede superar 100 caracteres')
    .refine(
      (value) => value === '' || z.email().safeParse(value).success,
      'El correo no tiene un formato válido',
    ),
})

export type ConfigurationFormValues = z.infer<typeof configurationFormSchema>
