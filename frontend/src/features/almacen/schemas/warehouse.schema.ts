import { z } from 'zod'

export const warehouseZoneSchema = z.object({
  idZona: z.number().int().positive(),
  nombre: z.string(),
  descripcion: z.string().nullable(),
})

export const warehouseZonesSchema = z.array(warehouseZoneSchema)

export const warehouseLocationSchema = z.object({
  idUbicacion: z.number().int().positive(),
  idZona: z.number().int().positive().nullable(),
  estante: z.string().nullable(),
  nivel: z.string().nullable(),
  zona: warehouseZoneSchema.nullable(),
})

export const warehouseLocationsSchema = z.array(warehouseLocationSchema)

export const zoneFormSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(50, 'El nombre no puede superar 50 caracteres'),
  descripcion: z.string(),
})

export type ZoneFormValues = z.infer<typeof zoneFormSchema>

export const locationFormSchema = z.object({
  idZona: z.string().min(1, 'Selecciona una zona'),
  estante: z
    .string()
    .trim()
    .max(20, 'El estante no puede superar 20 caracteres'),
  nivel: z.string().trim().max(20, 'El nivel no puede superar 20 caracteres'),
})

export type LocationFormValues = z.infer<typeof locationFormSchema>
