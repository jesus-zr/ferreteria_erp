export interface CompanyConfiguration {
  correo: string | null
  direccion: string | null
  idConfiguracion: number
  moneda: string | null
  nombreEmpresa: string | null
  ruc: string | null
  telefono: string | null
  zonaHoraria: string | null
}

export type ConfigurationPayload = Omit<CompanyConfiguration, 'idConfiguracion'>
