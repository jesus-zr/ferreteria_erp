export interface WarehouseZone {
  idZona: number
  nombre: string
  descripcion: string | null
}

export interface WarehouseLocation {
  idUbicacion: number
  idZona: number | null
  estante: string | null
  nivel: string | null
  zona: WarehouseZone | null
}

export interface ZonePayload {
  nombre: string
  descripcion: string | null
}

export interface LocationPayload {
  idZona: number
  estante: string | null
  nivel: string | null
}

export interface LocationQuery {
  buscar?: string
  idZona?: number
}
