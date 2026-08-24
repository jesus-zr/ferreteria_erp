export interface Category {
  idCategoria: number
  nombre: string
  descripcion: string | null
}

export interface CategoryPayload {
  nombre: string
  descripcion: string | null
}
