function requireEnvironmentVariable(value: string | undefined, name: string) {
  const normalizedValue = value?.trim()

  if (!normalizedValue) {
    throw new Error(`La variable de entorno ${name} no está configurada.`)
  }

  return normalizedValue.replace(/\/$/, '')
}

export const ENV = {
  apiUrl: requireEnvironmentVariable(
    import.meta.env.VITE_API_URL,
    'VITE_API_URL',
  ),
} as const
