import { format, isValid, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

const currencyFormatter = new Intl.NumberFormat('es-PE', {
  style: 'currency',
  currency: 'PEN',
  minimumFractionDigits: 2,
})

const integerFormatter = new Intl.NumberFormat('es-PE', {
  maximumFractionDigits: 0,
})

export function formatCurrency(value: string) {
  const numericValue = Number(value)
  return Number.isFinite(numericValue)
    ? currencyFormatter.format(numericValue)
    : 'S/ 0.00'
}

export function formatInteger(value: number) {
  return integerFormatter.format(value)
}

export function formatGeneratedAt(value: string) {
  const date = parseISO(value)

  if (!isValid(date)) {
    return 'Fecha no disponible'
  }

  return format(date, "d 'de' MMMM, HH:mm", { locale: es })
}

export function formatDateTime(value: string) {
  const date = parseISO(value)

  if (!isValid(date)) {
    return 'Fecha no disponible'
  }

  return format(date, 'dd/MM/yyyy, HH:mm', { locale: es })
}

export function parseMoneyToCents(value: string) {
  const normalizedValue = value.trim().replace(',', '.')

  if (!/^\d+(?:\.\d{1,2})?$/.test(normalizedValue)) {
    return 0
  }

  const [whole = '0', decimal = ''] = normalizedValue.split('.')
  return Number(whole) * 100 + Number(decimal.padEnd(2, '0'))
}

export function formatCurrencyFromCents(cents: number) {
  return currencyFormatter.format(cents / 100)
}
